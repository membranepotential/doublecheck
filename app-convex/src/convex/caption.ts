import { asObjectValidator, Infer, v } from 'convex/values';

import { internal } from './_generated/api';
import { type Doc } from './_generated/dataModel';
import { internalMutation, internalQuery, query } from './_generated/server';

import { scheduleExtraction } from './agents/statements';
import { authComponent } from './auth';
import { captionSchema } from './schema';

export const captionValidator = asObjectValidator(captionSchema);
export type Caption = Infer<typeof captionValidator>;

export const insert = internalMutation({
  args: {
    caption: v.object(captionSchema),
    upsert: v.optional(v.boolean()),
  },
  handler: async (ctx, { caption, upsert = false }) => {
    if (upsert) {
      const captionResult = await ctx.db
        .query('captions')
        .withIndex('by_utterance', (q) =>
          q.eq('session', caption.session).eq('utterance', caption.utterance),
        )
        .first();

      if (captionResult) {
        await ctx.db.replace(captionResult._id, caption);
      } else {
        await ctx.db.insert('captions', caption);
      }
    } else {
      await ctx.db.insert('captions', caption);
    }

    if (caption.final) {
      await scheduleExtraction(ctx, caption.session);

      // Update the session name
      await ctx.scheduler.runAfter(
        0,
        internal.agents.sessionNamer.updateSessionName,
        { sessionId: caption.session },
      );
    }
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
