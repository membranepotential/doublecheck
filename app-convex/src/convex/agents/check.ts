import { anthropic } from '@ai-sdk/anthropic';
import { runIdValidator, runResultValidator } from '@convex-dev/action-retrier';
import { hasToolCall, tool } from 'ai';
import { v } from 'convex/values';
import { z } from 'zod';

import { api, internal } from '../_generated/api';
import type { Id } from '../_generated/dataModel';
import {
  type ActionCtx,
  type MutationCtx,
  internalAction,
  internalMutation,
} from '../_generated/server';
import rateLimiter from '../rateLimiter';
import retrier from '../retrier';
import { factCheckSchema } from '../schema';
import { generateText } from './generate';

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

export const generate = internalAction({
  args: {
    statementId: v.id('statements'),
  },
  returns: v.object({
    statementId: v.id('statements'),
    check: v.object(factCheckSchema),
  }),
  handler: async (ctx, { statementId }) => {
    const statement = await ctx.runQuery(api.statement.get, {
      statement: statementId,
    });
    if (!statement) {
      throw new Error(`Statement not found: ${statementId}`);
    }

    const response = await generateText(ctx, 'factCheck', statement.session, {
      model: anthropic.chat('claude-haiku-4-5'),
      // model: anthropic.chat('claude-sonnet-4-5'),
      system,
      tools: {
        output: outputTool,
        web_search: anthropic.tools.webSearch_20250305({ maxUses: 1 }),
      },
      prompt: statement.claim,
      stopWhen: hasToolCall('output'),
      maxOutputTokens: 4000,
      temperature: 1,
    });

    const msg = response.toolCalls.find((msg) => msg.toolName === 'output');

    if (!msg) {
      throw new Error('No output tool call found in the response');
    }

    const check = schema.parse(msg.input);
    return { statementId, check };
  },
});

export const updateStatement = internalMutation({
  args: { runId: runIdValidator, result: runResultValidator },
  handler: async (ctx, { runId, result }) => {
    if (result.type === 'success') {
      await ctx.runMutation(internal.statement.updateCheck, result.returnValue);
    } else if (result.type === 'failed') {
      console.error(
        `Fact check definitely failed, Run ID ${runId}, `,
        result.error,
      );
    } else if (result.type === 'canceled') {
      console.warn(`Fact check was cancelled, Run ID ${runId}`);
    }
  },
});

export const run = internalAction({
  args: { statementId: v.id('statements') },
  handler: async (ctx: ActionCtx, { statementId }) => {
    await retrier.run(
      ctx,
      internal.agents.check.generate,
      { statementId },
      { onComplete: internal.agents.check.updateStatement },
    );
  },
});

export async function scheduleFactCheck(
  ctx: MutationCtx,
  statementId: Id<'statements'>,
) {
  const statement = await ctx.db.get(statementId);
  if (!statement) {
    throw new Error(`Statement not found: ${statementId}`);
  }

  if (statement.checkStarted || statement.check) {
    throw new Error('Fact check already started or completed');
  }

  const { ok, retryAfter } = await rateLimiter.limit(ctx, 'factCheck', {
    key: statement.session,
    reserve: true,
  });

  if (!ok) {
    // This should never happen, since we allow infinite reservations
    throw new Error('Unexpected rate limit exceeded for factCheck');
  }

  // Mark the check as started
  await ctx.db.patch(statementId, { checkStarted: true });

  return await ctx.scheduler.runAfter(
    retryAfter ?? 0,
    internal.agents.check.run,
    { statementId },
  );
}
