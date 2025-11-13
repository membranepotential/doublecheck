import { anthropic } from '@ai-sdk/anthropic';
import { Agent, createTool } from '@convex-dev/agent';
import { hasToolCall } from 'ai';
import { v } from 'convex/values';
import { z } from 'zod';

import { components, internal } from '../_generated/api';
import { type ActionCtx, internalAction } from '../_generated/server';
import { usageHandler } from './usage';

const system = `
You are a fact checker.
You search the web for diverse sources to confirm or refute a given statement.

For each source, write a short concise summary in less than 100 words.
Select a diverse selection of the most relevant sources.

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

const outputTool = createTool({
  description: 'Output the final answer of the fact checking.',
  args: schema,
  handler: async () => {},
});

export const agent = new Agent(components.agent, {
  name: 'FactChecker',
  languageModel: anthropic.chat('claude-sonnet-4-5'),
  instructions: system,
  tools: {
    output: outputTool,
    webSearchTool: anthropic.tools.webSearch_20250305({ maxUses: 5 }),
  },
  usageHandler,
});

export const generate = internalAction({
  args: {
    threadId: v.optional(v.string()),
    userId: v.optional(v.string()),
    prompt: v.string(),
  },
  handler: async (
    ctx: ActionCtx,
    { threadId, userId, prompt },
  ): Promise<z.infer<typeof schema>> => {
    const response = await agent.generateText(
      ctx,
      { threadId, userId },
      {
        prompt,
        stopWhen: hasToolCall('output'),
        maxOutputTokens: 16000,
        temperature: 1,
      },
    );

    const msg = response.toolCalls.find((msg) => msg.toolName === 'output');

    if (!msg) {
      throw new Error('No output tool call found in the response');
    }

    return msg.input as z.infer<typeof schema>;
  },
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
    await ctx.runMutation(internal.statement.updateCheck, {
      statement,
      ...response,
    });
  },
});
