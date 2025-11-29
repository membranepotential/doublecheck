import { anthropic } from '@ai-sdk/anthropic';
import { generateText } from 'ai';
import { v } from 'convex/values';

import { internal } from '../_generated/api';
import type { Id } from '../_generated/dataModel';
import {
  internalAction,
  type ActionCtx,
  type MutationCtx,
} from '../_generated/server';
import rateLimiter from '../rateLimiter';
import { usage } from './usage';

const system = `
You summarize transcripts and give them titles.
Find an accurate, precise, concise, descriptive and short title for the given transcript.
The title must be less than 60 tokens long.
Just output the raw title, do not prepend #.
If there was an error, respond with ERROR.
`.trim();

export async function generate(
  ctx: ActionCtx,
  sessionId: Id<'sessions'>,
  prompt: string,
): Promise<string> {
  const response = await generateText({
    model: anthropic.chat('claude-haiku-4-5'),
    system,
    prompt,
    maxOutputTokens: 60,
    temperature: 0.2,
  });

  await usage(ctx, sessionId, 'sessionNamer', 'claude-haiku-4-5', response);

  const title = response.text;

  if (!title) {
    throw new Error('No title generated');
  }

  if (title.trim().toUpperCase() === 'ERROR') {
    throw new Error('Error generating title');
  }

  return title.trim();
}

export const updateSessionName = internalAction({
  args: { sessionId: v.id('sessions') },
  handler: async (ctx, { sessionId }): Promise<void> => {
    const captions = await ctx.runQuery(internal.caption.list, {
      session: sessionId,
      order: 'asc',
    });

    const transcript = captions.map((c) => c.text).join('\n');

    if (transcript.length < 100) {
      // Dont generate title if the transcript is still short
      return;
    }

    try {
      const name = await generate(ctx, sessionId, transcript);
      await ctx.runMutation(internal.session.updateName, {
        sessionId,
        name,
      });
    } catch (e) {
      console.error('Failed to generate session name', e);

      // If generation fails, make sure another attempt is made later
      const { ok } = await rateLimiter.check(ctx, 'sessionNamer', {
        key: sessionId,
      });
      if (ok) {
        // No session namer scheduled
        await scheduleSessionNamer(ctx, sessionId);
      }
    }
  },
});

export async function scheduleSessionNamer(
  ctx: ActionCtx | MutationCtx,
  sessionId: Id<'sessions'>,
) {
  const { ok, retryAfter } = await rateLimiter.limit(ctx, 'sessionNamer', {
    key: sessionId,
    reserve: true,
  });

  if (ok) {
    await ctx.scheduler.runAfter(
      retryAfter ?? 0,
      internal.agents.sessionNamer.updateSessionName,
      { sessionId },
    );
  }
}
