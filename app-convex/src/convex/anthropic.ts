import { Anthropic } from '@anthropic-ai/sdk';
import { v } from 'convex/values';

import { internal } from './_generated/api';
import { internalAction, internalMutation } from './_generated/server';
import { usageSchema } from './schema';

export const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

export async function createMessage(query: any) {
	return await anthropic.beta.messages.create(query);
}

export const message = internalAction({
	args: { session: v.id('sessions'), query: v.any() },
	handler: async (ctx, { session, query }) => {
		const response = await createMessage(query);

		const usage = {
			cache_creation: response.usage.cache_creation ?? undefined,
			cache_creation_input_tokens: response.usage.cache_creation_input_tokens ?? undefined,
			cache_read_input_tokens: response.usage.cache_read_input_tokens ?? undefined,
			input_tokens: response.usage.input_tokens,
			output_tokens: response.usage.output_tokens,
			server_tool_use: response.usage.server_tool_use ?? undefined
		};

		await ctx.runMutation(internal.anthropic.usage, {
			session,
			model: response.model,
			usage
		});

		return response;
	}
});

export const usage = internalMutation({
	args: usageSchema,
	handler: async (ctx, usage) => {
		await ctx.db.insert('usage', usage);
	}
});

const prices = {
	sonnet: {
		input: 3, // per 1M tokens
		cache_5m_write: 3.75,
		cache_1h_write: 6,
		cache: 0.3,
		output: 15
	},
	haiku: {
		input: 0.8,
		cache_5m_write: 1,
		cache_1h_write: 1.6,
		cache: 0.08,
		output: 4
	}
};
