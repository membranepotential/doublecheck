import type { WorkflowStep } from '@convex-dev/workflow';
import { v } from 'convex/values';

import { internal } from '../_generated/api';
import type { Id } from '../_generated/dataModel';
import { internalMutation } from '../_generated/server';

import { defaultConfig } from '../config';
import { workflow } from '../pipeline';

const SYSTEM_PROMPT = `
You are a fact checker.
You search the web for sources to confirm or refute a given statement.
Write a short summary for each source and a general conclusion in less than 200 words.
Call the FactCheckingResult tool with the result.
Think carefully and select the most relevant sources.
`.trim();

const FactCheckingResultSchema = {
	type: 'object',
	required: ['factual', 'conclusion', 'sources'],
	properties: {
		factual: {
			type: 'string',
			description: 'fact checking result',
			enum: ['confirmed', 'refuted', 'uncertain']
		},
		conclusion: {
			type: 'string',
			description: 'general conclusion of the fact checking process'
		},
		sources: {
			type: 'array',
			description: 'the sources that confirm or refute the statement',
			items: {
				type: 'object',
				properties: {
					url: {
						type: 'string',
						description: 'url of the source'
					},
					summary: {
						type: 'string',
						description: 'summary of the content related to the statement'
					},
					corroboration: {
						enum: ['confirms', 'refutes', 'uncertain'],
						type: 'string',
						description:
							'if the source confirms or refutes the statement or is uncertain if conflicting'
					}
				},
				required: ['url', 'summary', 'corroboration']
			}
		}
	}
};

function collectFactCheckingResult(response: any) {
	for (const msg of response.content) {
		if (msg.type === 'tool_use' && msg.name === 'FactCheckingResult') {
			const { factual, conclusion, sources } = msg.input || {};
			if (factual && conclusion && sources) {
				return { factual, conclusion, sources };
			}
		}
	}
	return null;
}

async function runFactCheck(ctx: WorkflowStep, session: Id<'sessions'>, claim: string) {
	const prompt = {
		role: 'user',
		content: [{ type: 'text', text: claim }]
	};
	console.log('Running fact check with prompt:', claim);
	const config = defaultConfig.factChecking;
	const response = await ctx.runAction(internal.anthropic.message, {
		session,
		query: {
			model: config.model,
			max_tokens: config.maxTokens,
			temperature: config.temperature, // Must be 1 for thinking
			system: SYSTEM_PROMPT,
			messages: [prompt],
			tools: [
				{
					type: 'custom',
					name: 'FactCheckingResult',
					description: 'The final result of the fact checking process',
					input_schema: FactCheckingResultSchema
				},
				{
					name: 'web_search',
					type: 'web_search_20250305'
				}
			],
			thinking: config.enableThinking
				? { type: 'enabled', budget_tokens: config.thinkingBudgetTokens || 16000 }
				: { type: 'disabled' },
			betas: ['web-search-2025-03-05']
		}
	});
	return collectFactCheckingResult(response);
}

export const updateCheck = internalMutation({
	args: {
		statement: v.id('statements'),
		factual: v.union(v.literal('confirmed'), v.literal('refuted'), v.literal('uncertain')),
		conclusion: v.string(),
		sources: v.array(
			v.object({
				url: v.string(),
				summary: v.string(),
				corroboration: v.union(v.literal('confirms'), v.literal('refutes'), v.literal('uncertain'))
			})
		)
	},
	handler: async (ctx, { statement, ...check }) => {
		await ctx.db.patch(statement, { check });
	}
});

export const run = workflow.define({
	args: {
		session: v.id('sessions'),
		statement: v.id('statements'),
		claim: v.string()
	},
	handler: async (step, { session, statement, claim }): Promise<void> => {
		const result = await runFactCheck(step, session, claim);

		if (result) {
			console.log('Fact checking result:', result);
			await step.runMutation(internal.statement.check.updateCheck, { statement, ...result });
		}
	}
});
