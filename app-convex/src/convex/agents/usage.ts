import type { UsageHandler } from '@convex-dev/agent';

import { internal } from '../_generated/api';
import type { Id } from '../_generated/dataModel';
import { internalMutation } from '../_generated/server';
import { usageSchema } from '../schema';

export const usageHandler: UsageHandler = async (
  ctx,
  { threadId, userId, agentName, model, usage, providerMetadata },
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
      server_tool_use: anthropic?.server_tool_use,
    },
  });
};

export const record = internalMutation({
  args: usageSchema,
  handler: async (ctx, usage) => {
    await ctx.db.insert('usage', usage);
  },
});
