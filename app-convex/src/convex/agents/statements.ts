import { anthropic } from '@ai-sdk/anthropic';
import {
  generateObject,
  type AssistantModelMessage,
  type ModelMessage,
  type UserModelMessage,
} from 'ai';
import { v } from 'convex/values';
import { z } from 'zod';

import { internal } from '../_generated/api';
import type { Doc, Id } from '../_generated/dataModel';
import {
  internalAction,
  internalMutation,
  type MutationCtx,
} from '../_generated/server';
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
Assistant: {statements: [{topic: 'Eiffel Tower', claim: 'The Eiffel Tower is in Paris and the highest building of France.'}]}

User: The pyramids of Gizeh were build in old Egypt
Assistant: {statements: []}
User: by stacking large stones.
Assistant: {statements: [{topic: 'Pyramids of Gizeh', claim: 'The pyramids of Gizeh were build in old Egypt by stacking large stones.'}]}
User: They are one of the world wonders.
Assistant: {statements: [{topic: 'Pyramids of Gizeh', claim: 'The pyramids of Gizeh are one of the world wonders.'}]}

User: We conducted several physics experiments in our lab.
Assistant: {statements: []}
User: For our study we can conclude
Assistant: {statements: []}
User: that water boils at 100 degrees Celsius.
Assistant: {statements: [{topic: 'Physics Experiments', claim: 'Water boils at 100 degrees Celsius.'}]}

User: We can look at the area, germany is larger than france.
Assistant: {statements: [{topic: 'Geography', claim: 'Germany is larger than France.'}]}`.trim();

const schema = z.object({
  statements: z
    .array(
      z.object({
        topic: z.string().describe('current conversational topic'),
        claim: z.string().describe('verifiable/falsifiable claim'),
      }),
    )
    .describe('list of extracted unique statements'),
});

function getStatementsAtTime(
  statements: Doc<'statements'>[],
  start: number,
  end: number,
) {
  return statements.filter(
    (statement) =>
      (statement.before ?? Infinity) > start &&
      (statement.before ?? Infinity) <= end,
  );
}

function captionsToMessage(captions: Doc<'captions'>[]): UserModelMessage {
  const transcript = captions.map((c) => c.text).join('\n');
  return {
    role: 'user',
    content: [{ type: 'text', text: transcript }],
  };
}

function statementsToMessage(
  statements: Doc<'statements'>[],
): AssistantModelMessage {
  const response = schema.parse({
    statements: statements.map((statement) => ({
      topic: statement.topic,
      claim: statement.claim,
    })),
  });
  return {
    role: 'assistant',
    content: [{ type: 'text', text: JSON.stringify(response) }],
  };
}

function reconstructMessages(
  captions: Doc<'captions'>[],
  statements: Doc<'statements'>[],
) {
  // Sort captions by start time
  captions.sort((a, b) => a.start - b.start);

  const messages: ModelMessage[] = [];
  let time = 0;
  let nextCaptions: Doc<'captions'>[] = [];

  for (const caption of captions) {
    nextCaptions.push(caption);

    // Find statements that occur before the end of this caption
    const nextStatements = getStatementsAtTime(statements, time, caption.end);

    // If captions have statements, append a user/assistant message pair
    if (nextStatements.length > 0) {
      messages.push(captionsToMessage(nextCaptions));
      messages.push(statementsToMessage(nextStatements));

      nextCaptions = [];
      time = caption.end;
    }
  }

  if (nextCaptions.length === 0) {
    // No unprocessed captions
    return [];
  }

  // Append unprocessed captions
  messages.push(captionsToMessage(nextCaptions));

  return messages;
}

export const extract = internalAction({
  args: { sessionId: v.id('sessions') },
  handler: async (ctx, { sessionId }) => {
    const captions = await ctx.runQuery(internal.caption.list, {
      session: sessionId,
      order: 'desc',
      limit: 100,
    });
    const statements = await ctx.runQuery(internal.statement.list, {
      session: sessionId,
    });

    const messages = reconstructMessages(captions, statements);

    if (messages.length > 0) {
      console.debug('Statement extraction', messages);

      const response = await generateObject({
        model: anthropic.chat('claude-haiku-4-5'),
        system,
        schema,
        messages,
        temperature: 0,
      });
      const extracted = response.object?.statements ?? [];
      console.debug('Extracted statements', extracted);

      if (extracted.length > 0) {
        await ctx.runMutation(internal.statement.createMany, {
          session: sessionId,
          before: captions[captions.length - 1].end,
          statements: extracted,
        });
      }

      await usage(
        ctx,
        sessionId,
        'statementExtraction',
        'claude-haiku-4-5',
        response,
      );
    }

    await ctx.runMutation(internal.agents.statements.loopExtraction, {
      sessionId,
    });
  },
});

export const loopExtraction = internalMutation({
  args: { sessionId: v.id('sessions') },
  handler: async (ctx, { sessionId }) => {
    const session = await ctx.db.get(sessionId);
    if (!session) {
      throw new Error('Session not found');
    }
    const extractor = session.extractor || {};

    if (!extractor.nextAt) {
      // No further extraction requested
      ctx.db.patch(sessionId, {
        extractor: { current: undefined, nextAt: undefined },
      });
    } else {
      // Run the next extraction
      const pid = await ctx.scheduler.runAt(
        extractor.nextAt,
        internal.agents.statements.extract,
        { sessionId },
      );
      ctx.db.patch(sessionId, {
        extractor: { current: pid, nextAt: undefined },
      });
    }
  },
});

export async function scheduleExtraction(
  ctx: MutationCtx,
  sessionId: Id<'sessions'>,
) {
  const session = await ctx.db.get(sessionId);

  if (!session) {
    throw new Error('Session not found');
  }

  const extractor = session.extractor || {};

  if (!extractor.current) {
    // No extraction process is currently running, start one immediately
    const pid = await ctx.scheduler.runAfter(
      0,
      internal.agents.statements.extract,
      { sessionId },
    );
    await ctx.db.patch(sessionId, {
      extractor: { current: pid, nextAt: undefined },
    });
    return;
  } else {
    // Extraction process is currently running, request extraction in the future
    ctx.db.patch(sessionId, {
      extractor: { current: extractor.current, nextAt: Date.now() },
    });
  }
}
