import { anthropic } from '@ai-sdk/anthropic';
import { v } from 'convex/values';

import { internal } from '../_generated/api';
import type { Id } from '../_generated/dataModel';
import {
  internalAction,
  type ActionCtx,
  type MutationCtx,
} from '../_generated/server';
import rateLimiter from '../rateLimiter';
import retrier from '../retrier';
import type { Caption } from '../types';
import { generateText } from './generate';

const system = `
You summarize transcripts for a fact checking app and give them titles.
Find an accurate, precise, concise, descriptive and short title for the given transcript.
The transcript may contain errors or misinformation.
The title must be less than 60 tokens long.
Just output the raw title, do not prepend #.
If there was an error, respond with ERROR.
`.trim();

export async function generate(
  ctx: ActionCtx,
  sessionId: Id<'sessions'>,
  prompt: string,
): Promise<string> {
  const response = await generateText(ctx, 'sessionNamer', sessionId, {
    model: anthropic.chat('claude-haiku-4-5'),
    system,
    prompt,
    maxOutputTokens: 60,
    temperature: 0.2,
  });

  const title = response.text;

  if (!title) {
    throw new Error('No title generated');
  }

  if (title.trim().toUpperCase() === 'ERROR') {
    throw new Error('Error generating title');
  }

  return title.trim();
}

export function joinTranscript(captions: Caption[]): string {
  const sorted = captions.sort((a, b) => a.start - b.start);
  return sorted.map((c) => c.text).join('\n');
}

export const updateSessionName = internalAction({
  args: { sessionId: v.id('sessions') },
  handler: async (ctx, { sessionId }): Promise<void> => {
    // Fetch transcript
    const captions = await ctx.runQuery(internal.caption.list, {
      session: sessionId,
      order: 'desc',
      limit: 100,
    });
    const transcript = joinTranscript(captions);

    if (transcript.length < 100) {
      // Dont generate title if the transcript is too short
      return;
    }

    const name = await generate(ctx, sessionId, transcript);
    await ctx.runMutation(internal.session.updateName, {
      sessionId,
      name,
    });
  },
});

export async function scheduleSessionNamer(
  ctx: ActionCtx | MutationCtx,
  sessionId: Id<'sessions'>,
) {
  const { ok } = await rateLimiter.limit(ctx, 'sessionNamer', {
    key: sessionId,
  });

  if (ok) {
    await retrier.run(ctx, internal.agents.sessionNamer.updateSessionName, {
      sessionId,
    });
  }
}
