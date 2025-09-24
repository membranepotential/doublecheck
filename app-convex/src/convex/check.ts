import { v } from 'convex/values';
import { internal } from './_generated/api';
import { internalAction } from './_generated/server';

import Anthropic from '@anthropic-ai/sdk';
import { Doc } from './_generated/dataModel';
import { AnthropicConfig, anthropicConfigSchema } from './config';

const SYSTEM_PROMPT =
	'You are a fact checker. You search the web for sources to confirm or refute a given statement. Write a short summary for each source and a general conclusion in less than 200 words. \n\nCall the FactCheckingResult tool with the result. \n\nThink carefully and select the most relevant sources.';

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

async function runFactCheck(claim: string, apiKey: string, config: AnthropicConfig) {
	const anthropic = new Anthropic({ apiKey: apiKey || process.env.ANTHROPIC_API_KEY || '' });

	const prompt = {
		role: 'user',
		content: [{ type: 'text', text: claim }]
	};
	console.log('Running fact check with prompt:', claim);

	// @ts-ignore
	return await anthropic.beta.messages.create({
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
	});
}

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

export async function checkFactualClaim(claim: string, apiKey: string, config: AnthropicConfig) {
	const response = await runFactCheck(claim, apiKey, config);
	return collectFactCheckingResult(response);
}

export const check = internalAction({
	args: {
		statement: v.id('statements'),
		claim: v.string(),
		apiKey: v.string(),
		config: anthropicConfigSchema
	},
	handler: async (ctx, { statement, claim, apiKey, config }): Promise<Doc<'statements'> | null> => {
		const result = await checkFactualClaim(claim, apiKey, config);

		if (!result) {
			console.log('No fact checking result found');
			return null;
		}

		console.log('Fact checking result:', result);
		return await ctx.runMutation(internal.statement.updateCheck, { statement, ...result });
	}
});
