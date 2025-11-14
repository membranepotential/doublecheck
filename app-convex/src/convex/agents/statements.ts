import { anthropic } from '@ai-sdk/anthropic';
import { generateObject, type ModelMessage } from 'ai';
import { v } from 'convex/values';
import { z } from 'zod';

import { internal } from '../_generated/api';
import { type Id } from '../_generated/dataModel';
import { internalAction, type MutationCtx } from '../_generated/server';
import rateLimiter from '../rateLimiter';
import { usage } from './usage';

const system = `
You extract statements from a transcript.
A statement is a single claim/fact, which must be verifiable/falsifiable using a collection of documents.  
A statement is a full sentence.
Extract statements only from complete sentences.
If the latest text do not yet contain any statements, return an empty list.
Do not extract duplicate statements.
Resolve pronouns until each statement is independent from the context.
Label each statement with the current broad conversational topic.

Examples:

User: The Eiffel Tower is in Paris and the highest building of France.
Assistant: {
  statements: [
    {topic: 'Eiffel Tower', claim: 'The Eiffel Tower is in Paris.'},
    {topic: 'Eiffel Tower', claim: 'The Eiffel Tower is the highest building of France.'}
  ]}

User: The pyramids of Gizeh were build in old Egypt
Assistant: {statements: []}
User: by stacking large stones.
Assistant: {statements: [{topic: 'Pyramids of Gizeh', claim: 'The pyramids of Gizey were build in old Egypt by stacking large stones.'}]}
User: They are one of the world wonders.
Assistant: {statements: [{topic: 'Pyramids of Gizeh', claim: 'The pyramids of Gizeh are one of the world wonders.'}]}

User: We conducted several physics experiments in our lab.
Assistant: {statements: []}
User: For our study we can conclude
Assistant: {statements: []}
User: that water boils at 100 degrees Celsius.
Assistant: {statements: [{topic: 'Physics Experiments', claim: 'Water boils at 100 degrees Celsius.'}]}
User: We can look at the area, germany is larger than france.
Assistant: {statements: [{topic: 'Geography', claim: 'Germany is larger than France.'}]}
`.trim();

const schema = z.object({
  statements: z
    .array(
      z.object({
        topic: z.string().describe('current conversational topic'),
        claim: z.string().describe('verifiable/falsifiable claim'),
      }),
    )
    .describe('list of extracted statements'),
});

export const extract = internalAction({
  args: { sessionId: v.id('sessions') },
  handler: async (ctx, { sessionId }) => {
    const captions = await ctx.runQuery(internal.caption.list, {
      session: sessionId,
    });
    const statements = await ctx.runQuery(internal.statement.list, {
      session: sessionId,
    });

    const transcript = captions.map((c) => c.text).join('\n');
    const messages: ModelMessage[] = [
      {
        role: 'user',
        content: [
          { type: 'text', text: transcript },
          { type: 'text', text: JSON.stringify({ statements }) },
        ],
      },
    ];

    const response = await generateObject({
      model: anthropic.chat('claude-haiku-4-5'),
      system,
      schema,
      messages,
      temperature: 0,
    });

    // TODO: Record usage
    // await ctx.scheduler.runAfter(0, internal.agents.usage.u
    await usage(
      ctx,
      sessionId,
      'statementExtraction',
      'claude-haiku-4-5',
      response,
    );

    // Schedule fact checks
    for (const { topic, claim } of response.object?.statements) {
      const statementId = await ctx.runMutation(internal.statement.insert, {
        session: sessionId,
        topic,
        claim,
      });
      await ctx.scheduler.runAfter(0, internal.agents.check.run, {
        sessionId,
        statementId,
        claim,
      });
    }
  },
});

export async function scheduleExtraction(
  ctx: MutationCtx,
  sessionId: Id<'sessions'>,
) {
  const { ok, retryAfter } = await rateLimiter.limit(
    ctx,
    'statementExtraction',
    { key: sessionId, reserve: true },
  );

  if (ok) {
    return await ctx.scheduler.runAfter(
      retryAfter ?? 0,
      internal.agents.statements.extract,
      { sessionId },
    );
  }
}
