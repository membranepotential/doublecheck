import { anthropic } from '@ai-sdk/anthropic';
import { generateText, hasToolCall, tool } from 'ai';
import { v } from 'convex/values';
import { z } from 'zod';

import { internal } from '../_generated/api';
import type { Id } from '../_generated/dataModel';
import {
  type ActionCtx,
  type MutationCtx,
  internalAction,
} from '../_generated/server';
import rateLimiter from '../rateLimiter';
import { usage } from './usage';

const system = `
You are a fact checker.
You search the web for diverse sources to confirm or refute a given statement.

Select 3-5 relevant and diverse sources from the web search.
For each source, write a short concise summary in less than 100 words.

Write a general concise conclusion in less than 100 words.
The conclusion should omit the overall fact checking result given in the 'factual' field.
The conclusion should explain how the sources lead to the fact checking result.
Do not use citations.

Call the output tool with the result.
`.trim();

const schema = z.object({
  factual: z
    .enum(['confirmed', 'refuted', 'uncertain'])
    .describe('fact checking result'),
  conclusion: z
    .string()
    .describe('general conclusion of the fact checking process'),
  sources: z
    .array(
      z.object({
        url: z.string().describe('url of the source'),
        title: z.string().describe('title of the source'),
        summary: z
          .string()
          .describe(
            'short concise summary of the content related to the statement',
          ),
        corroboration: z
          .enum(['confirms', 'refutes', 'uncertain'])
          .describe(
            'if the source confirms or refutes the statement or is uncertain if conflicting',
          ),
      }),
    )
    .describe(
      'sources that confirm, refute or provide conflicting information about the statement',
    ),
});

const outputTool = tool({
  name: 'output',
  description: 'Output the final answer of the fact checking.',
  inputSchema: schema,
});

export async function generate(
  ctx: ActionCtx,
  sessionId: Id<'sessions'>,
  prompt: string,
): Promise<z.infer<typeof schema>> {
  const response = await generateText({
    model: anthropic.chat('claude-haiku-4-5'),
    // model: anthropic.chat('claude-sonnet-4-5'),
    system,
    tools: {
      output: outputTool,
      web_search: anthropic.tools.webSearch_20250305({ maxUses: 1 }),
    },
    prompt,
    stopWhen: hasToolCall('output'),
    maxOutputTokens: 4000,
    temperature: 1,
  });

  await usage(ctx, sessionId, 'factCheck', 'claude-haiku-4-5', response);

  const msg = response.toolCalls.find((msg) => msg.toolName === 'output');

  if (!msg) {
    throw new Error('No output tool call found in the response');
  }

  return msg.input as z.infer<typeof schema>;
}

export const run = internalAction({
  args: {
    sessionId: v.id('sessions'),
    statementId: v.id('statements'),
    claim: v.string(),
  },
  handler: async (ctx: ActionCtx, { sessionId, statementId, claim }) => {
    const check = await generate(ctx, sessionId, claim);
    await ctx.runMutation(internal.statement.updateCheck, {
      statementId,
      check,
    });
  },
});

export async function scheduleFactCheck(
  ctx: MutationCtx,
  sessionId: Id<'sessions'>,
  statementId: Id<'statements'>,
  claim: string,
) {
  const { ok, retryAfter } = await rateLimiter.limit(ctx, 'factCheck', {
    key: sessionId,
    reserve: true,
  });

  if (ok) {
    return await ctx.scheduler.runAfter(
      retryAfter ?? 0,
      internal.agents.check.run,
      {
        sessionId,
        statementId,
        claim,
      },
    );
  }
}
