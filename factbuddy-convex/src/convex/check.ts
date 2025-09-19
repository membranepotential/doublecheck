import { v } from 'convex/values';
import { internal } from './_generated/api';
import { internalAction, internalMutation } from './_generated/server';

import Anthropic from '@anthropic-ai/sdk';
import { Doc } from './_generated/dataModel';

const anthropic = new Anthropic();

const SYSTEM_PROMPT =
	'You are a fact checker. You search the web for sources to confirm or refute a given statement. Write a short summary for each source and a general conclusion in less than 200 words. \n\nCall the FactCheckingResult tool with the result. \n\nThink carefully and select the most relevant sources.';

interface FactCheckingResult {
	factual: 'confirmed' | 'refuted' | 'uncertain';
	conclusion: string;
	sources: Array<{
		url: string;
		summary: string;
		corroboration: 'confirms' | 'refutes' | 'uncertain';
	}>;
}

const FactCheckingResultSchema = {
	type: 'object',
	required: ['factual', 'conclusion', 'sources', 'summary'],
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

async function runFactCheck(claim: string) {
	const prompt = {
		role: 'user',
		content: [{ type: 'text', text: claim }]
	};
	console.log('Running fact check with prompt:', prompt);

	// @ts-ignore
	return await anthropic.beta.messages.create({
		model: 'claude-sonnet-4-20250514',
		max_tokens: 20000,
		temperature: 1,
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
		thinking: {
			type: 'enabled',
			budget_tokens: 16000
		},
		betas: ['web-search-2025-03-05']
	});
}

function collectFactCheckingResult(response: any): FactCheckingResult | null {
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

export async function checkFactualClaim(claim: string): Promise<FactCheckingResult | null> {
	const response = await runFactCheck(claim);
	return collectFactCheckingResult(response);
}

export const insert = internalMutation({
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

export const check = internalAction({
	args: { statement: v.id('statements'), claim: v.string() },
	handler: async (ctx, { statement, claim }): Promise<Doc<'statements'> | null> => {
		const result = await checkFactualClaim(claim);

		if (!result) {
			console.log('No fact checking result found');
			return null;
		}

		console.log('Fact checking result:', result);
		const doc = await ctx.runMutation(internal.check.insert, { statement, ...result });
		return doc;
	}
});
