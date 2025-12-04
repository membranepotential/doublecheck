import type { WithoutSystemFields } from 'convex/server';
import { asObjectValidator, ConvexError, v } from 'convex/values';

import { internal } from './_generated/api';
import type { Doc, Id } from './_generated/dataModel';
import {
  internalMutation,
  internalQuery,
  type MutationCtx,
  query,
} from './_generated/server';

import { scheduleExtraction } from './agents/statementExtractor';
import { authComponent } from './auth';
import { captionSchema } from './schema';
import type { Caption } from './types';

type CaptionInput = WithoutSystemFields<Caption>;

async function upsertByUtterance(
  ctx: MutationCtx,
  caption: CaptionInput,
): Promise<Id<'captions'>> {
  const captionResult = await ctx.db
    .query('captions')
    .withIndex('by_utterance', (q) =>
      q.eq('session', caption.session).eq('utterance', caption.utterance),
    )
    .first();

  if (captionResult) {
    await ctx.db.replace(captionResult._id, caption);
    return captionResult._id;
  } else {
    return await ctx.db.insert('captions', caption);
  }
}

export const insert = internalMutation({
  args: {
    caption: asObjectValidator(captionSchema),
    upsert: v.optional(v.boolean()),
  },
  handler: async (
    ctx,
    { caption, upsert = false },
  ): Promise<Id<'captions'>> => {
    // Get session
    const session = await ctx.db.get(caption.session);
    if (!session) {
      throw new ConvexError('Session not found');
    }

    // Insert or upsert caption
    let captionId: Id<'captions'>;
    if (upsert) {
      captionId = await upsertByUtterance(ctx, caption);
    } else {
      captionId = await ctx.db.insert('captions', caption);
    }

    // If final caption, schedule statement extraction
    if (caption.final) {
      await scheduleExtraction(ctx, session._id);
    }

    // Stop transcriptions if user out of credits
    await ctx.scheduler.runAfter(0, internal.credit.watchRemainingCredits, {
      user: session.user,
    });

    return captionId;
  },
});

export const list = internalQuery({
  args: {
    session: v.id('sessions'),
    after: v.optional(v.number()),
    order: v.optional(v.union(v.literal('asc'), v.literal('desc'))),
    limit: v.optional(v.number()),
  },
  handler: async (
    ctx,
    { session, after, order, limit },
  ): Promise<Doc<'captions'>[]> => {
    const query = ctx.db
      .query('captions')
      .withIndex('by_session', (q) =>
        q.eq('session', session).gte('start', after ?? 0),
      )
      .order(order ?? 'asc');

    if (limit !== undefined) {
      return await query.take(limit);
    }

    return await query.collect();
  },
});

export const recent = query({
  args: {
    session: v.id('sessions'),
    n: v.number(),
  },
  handler: async (ctx, { session, n }): Promise<Doc<'captions'>[]> => {
    const user = await authComponent.getAuthUser(ctx);

    const sessionData = await ctx.runQuery(internal.session.get, { session });
    if (!sessionData || sessionData.user !== user._id) {
      throw new Error('Session not found or access denied');
    }

    return await ctx.db
      .query('captions')
      .withIndex('by_session', (q) => q.eq('session', session))
      .order('desc')
      .take(n);
  },
});
