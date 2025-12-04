import { type FlexibleSchema } from '@ai-sdk/provider-utils';
import {
  generateObject as generateObjectBase,
  generateText as generateTextBase,
} from 'ai';

import { internal } from '../_generated/api';
import type { Id } from '../_generated/dataModel';
import { type ActionCtx, internalMutation } from '../_generated/server';

import { usageSchema } from '../schema';

export async function generateText(
  ctx: ActionCtx,
  name: string,
  sessionId: Id<'sessions'>,
  options: Parameters<typeof generateTextBase>[0],
) {
  const response = await generateTextBase(options);

  const modelId =
    typeof options.model === 'string' ? options.model : options.model.modelId;
  await usage(ctx, sessionId, name, modelId, response);

  return response;
}

export async function generateObject<T extends FlexibleSchema<unknown>>(
  ctx: ActionCtx,
  name: string,
  sessionId: Id<'sessions'>,
  options: Parameters<typeof generateObjectBase<T>>[0],
) {
  const response = await generateObjectBase<T>(options);

  const modelId =
    typeof options.model === 'string' ? options.model : options.model.modelId;
  await usage(ctx, sessionId, name, modelId, response);

  return response;
}

interface CacheCreation {
  ephemeral_1h_input_tokens: number;
  ephemeral_5m_input_tokens: number;
}

interface ServerToolUsage {
  web_search_requests: number;
}

interface AnthropicUsage {
  cache_creation: CacheCreation | null;
  cache_creation_input_tokens: number | null;
  cache_read_input_tokens: number | null;
  input_tokens: number;
  output_tokens: number;
  server_tool_use: ServerToolUsage | null;
  service_tier: 'standard' | 'priority' | 'batch' | null;
}

export async function usage(
  ctx: ActionCtx,
  sessionId: Id<'sessions'>,
  agentName: string,
  model: string,
  response: { providerMetadata?: { anthropic?: { usage?: AnthropicUsage } } },
) {
  const anthropic = response.providerMetadata!.anthropic!
    .usage as unknown as AnthropicUsage;
  await ctx.runMutation(internal.agents.generate.record, {
    session: sessionId,
    label: agentName,
    model,
    usage: {
      input_tokens: anthropic.input_tokens,
      output_tokens: anthropic.output_tokens,
      cache_creation_input_tokens: anthropic?.cache_creation_input_tokens ?? 0,
      cache_read_input_tokens: anthropic?.cache_read_input_tokens ?? 0,
      cache_creation: anthropic?.cache_creation ?? undefined,
      server_tool_use: anthropic?.server_tool_use ?? undefined,
    },
  });
}

export const record = internalMutation({
  args: usageSchema,
  handler: async (ctx, usage) => {
    await ctx.db.insert('usage', usage);
  },
});
