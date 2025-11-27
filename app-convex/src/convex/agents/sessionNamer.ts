import { anthropic } from '@ai-sdk/anthropic';
import { generateText } from 'ai';
import { v } from 'convex/values';

import { internal } from '../_generated/api';
import type { Id } from '../_generated/dataModel';
import { internalAction, type ActionCtx } from '../_generated/server';
import rateLimiter from '../rateLimiter';
import { usage } from './usage';

const system = `
You summarize transcripts and give them titles.
Find an accurate, precise, concise, descriptive and short title for the given transcript.
The title must be less than 60 tokens long.
Just output the raw title, do not prepend #.
`.trim();

export async function generate(
  ctx: ActionCtx,
  sessionId: Id<'sessions'>,
  prompt: string,
): Promise<string> {
  const response = await generateText({
    model: anthropic.chat('claude-haiku-4-5'),
    // model: anthropic.chat('claude-sonnet-4-5'),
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

  return title;
}

export const updateSessionName = internalAction({
  args: { sessionId: v.id('sessions') },
  handler: async (ctx, { sessionId }): Promise<void> => {
    const { ok } = await rateLimiter.limit(ctx, 'sessionNamer', {
      key: sessionId,
    });

    if (ok) {
      const captions = await ctx.runQuery(internal.caption.list, {
        session: sessionId,
        order: 'asc',
        limit: 1000,
      });

      const transcript = captions.map((c) => c.text).join('\n');
      const name = await generate(ctx, sessionId, transcript);

      await ctx.runMutation(internal.session.updateName, {
        sessionId,
        name,
      });
    }
  },
});
