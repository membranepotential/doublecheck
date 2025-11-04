import { v } from 'convex/values';

import { internal } from './_generated/api';
import { type Doc } from './_generated/dataModel';
import { internalMutation, internalQuery, query } from './_generated/server';

import { authComponent } from './auth';
import { processCaption } from './pipeline';

export const insert = internalMutation({
  args: {
    caption: v.object({
      session: v.id('sessions'),
      transcription: v.id('transcriptions'),
      utterance: v.string(),
      final: v.boolean(),
      start: v.number(),
      end: v.number(),
      language: v.string(),
      text: v.string(),
    }),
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
        return captionResult._id;
      }
    }

    const captionId = await ctx.db.insert('captions', caption);

    if (caption.final) {
      // Send the caption to the agents
      await processCaption(ctx, caption.session, caption.text);
    }

    return captionId;
  },
});

export const list = internalQuery({
  args: {
    session: v.id('sessions'),
    after: v.optional(v.number()),
  },
  handler: async (ctx, { session, after }): Promise<Doc<'captions'>[]> => {
    return await ctx.db
      .query('captions')
      .withIndex('by_session', (q) =>
        q.eq('session', session).gte('start', after ?? 0),
      )
      .order('asc')
      .collect();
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
