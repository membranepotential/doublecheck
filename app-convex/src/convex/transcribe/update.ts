import { v } from 'convex/values';

import gladia from '../../gladia';
import { internal } from '../_generated/api';
import {
  internalAction,
  internalMutation,
  internalQuery,
} from '../_generated/server';

export const get = internalQuery({
  args: { transcriptionId: v.id('transcriptions') },
  handler: async (ctx, { transcriptionId }) => {
    return await ctx.db.get(transcriptionId);
  },
});

/* Update transcription when started processing */
export const afterStart = internalMutation({
  args: {
    transcriptionId: v.id('transcriptions'),
    gladiaId: v.string(),
    url: v.optional(v.string()),
  },
  handler: async (ctx, { transcriptionId, gladiaId, url }) => {
    await ctx.db.patch(transcriptionId, { gladiaId, url });
  },
});

/* Fetch transcription from gladia and update */
export const fetchAndUpdate = internalAction({
  args: { transcriptionId: v.id('transcriptions') },
  handler: async (ctx, { transcriptionId }) => {
    const transcription = await ctx.runQuery(internal.transcribe.update.get, {
      transcriptionId,
    });
    if (!transcription) {
      throw new Error('Transcription not found');
    }

    if (!transcription.gladiaId) {
      await ctx.runMutation(internal.transcribe.update.delete_, {
        transcriptionId,
      });
      return;
    }

    if (!transcription.billingTime || !transcription.completedAt) {
      const session = await ctx.runQuery(internal.session.get, {
        session: transcription.session,
      });

      let response;
      if (session.sourceType === 'live') {
        response = await gladia.live.get(transcription.gladiaId);
      } else if (session.sourceType === 'recording') {
        response = await gladia.recorded.get(transcription.gladiaId);
      }

      await ctx.runMutation(internal.transcribe.update.metadata, {
        transcriptionId,
        completedAt: response?.completed_at ?? undefined,
        billingTime: response?.result?.metadata.billing_time ?? undefined,
      });
    }
  },
});

/* Update transcription when completed */
export const metadata = internalMutation({
  args: {
    transcriptionId: v.id('transcriptions'),
    completedAt: v.optional(v.string()),
    billingTime: v.optional(v.number()),
  },
  handler: async (ctx, { transcriptionId, completedAt, billingTime }) => {
    const completedAtDate = completedAt
      ? new Date(completedAt).getTime()
      : undefined;
    await ctx.db.patch(transcriptionId, {
      completedAt: completedAtDate,
      billingTime,
      url: undefined,
    });
  },
});

export const delete_ = internalMutation({
  args: { transcriptionId: v.id('transcriptions') },
  handler: async (ctx, { transcriptionId }) => {
    await ctx.db.delete(transcriptionId);
  },
});
