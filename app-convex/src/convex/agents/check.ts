import { anthropic } from '@ai-sdk/anthropic';
import { Agent } from '@convex-dev/agent';
import { v } from 'convex/values';
import { z } from 'zod';

import { components, internal } from '../_generated/api';
import { type ActionCtx, internalAction } from '../_generated/server';
import { usageHandler } from './usage';

const system = `
You are a fact checker.
You search the web for sources to confirm or refute a given statement.

For each source, write a short concise summary in less than 100 words.
Select a diverse selection of the most relevant sources.

Write a general concise conclusion in less than 100 words.
The conclusion should omit the overall fact checking result given in the 'factual' field.
The conclusion should explain how the sources lead to the fact checking result.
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
        summary: z
          .string()
          .describe('summary of the content related to the statement'),
        corroboration: z
          .enum(['confirms', 'refutes', 'uncertain'])
          .describe(
            'if the source confirms or refutes the statement or is uncertain if conflicting',
          ),
      }),
    )
    .describe('the sources that confirm or refute the statement'),
});

export const agent = new Agent(components.agent, {
  name: 'FactChecker',
  languageModel: anthropic.chat('claude-sonnet-4-5'),
  instructions: system,
  tools: {
    webSearchTool: anthropic.tools.webSearch_20250305({ maxUses: 5 }),
  },
  usageHandler,
});

export const generate = agent.asObjectAction({
  schema,
  maxOutputTokens: 16000,
  temperature: 1,
});

export const run = internalAction({
  args: {
    session: v.id('sessions'),
    statement: v.id('statements'),
    claim: v.string(),
  },
  handler: async (ctx: ActionCtx, { session, statement, claim }) => {
    const { threadId } = await agent.createThread(ctx, { userId: session });
    const response = await ctx.runAction(internal.agents.check.generate, {
      threadId,
      prompt: claim,
    });

    if (!response?.object) {
      throw new Error('Fact checking failed: no result');
    }

    await ctx.runMutation(internal.statement.updateCheck, {
      statement,
      ...response.object,
    });
  },
});
