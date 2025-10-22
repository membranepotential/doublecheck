import type { UsageHandler } from '@convex-dev/agent';

import { internal } from '../_generated/api';
import type { Id } from '../_generated/dataModel';
import { internalMutation } from '../_generated/server';
import { usageSchema } from '../schema';

export const usageHandler: UsageHandler = async (
	ctx,
	{ threadId, userId, agentName, model, usage, providerMetadata }
) => {
	const anthropic = providerMetadata?.anthropic?.usage;
	await ctx.runMutation(internal.agents.usage.record, {
		session: userId as Id<'sessions'>,
		threadId: threadId,
		label: agentName,
		model,
		usage: {
			input_tokens: usage.inputTokens ?? 0,
			output_tokens: usage.outputTokens ?? 0,
			cache_creation_input_tokens: anthropic?.cache_creation_input_tokens,
			cache_read_input_tokens: anthropic?.cache_read_input_tokens,
			cache_creation: anthropic?.cache_creation,
			server_tool_use: anthropic?.server_tool_use
		}
	});
};

export const record = internalMutation({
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
