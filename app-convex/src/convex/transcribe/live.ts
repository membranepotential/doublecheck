import { ConvexError, v } from 'convex/values';

import gladia, { type CallbackLiveMessage } from '../../gladia';
import { internal } from '../_generated/api';
import { httpAction, internalAction, mutation } from '../_generated/server';
import { calculateUserBalance } from '../credit';
import {
  authorizeSession,
  getCurrentTranscription,
  parseCallbackParams,
} from './utils';

export const create = mutation({
  args: { sessionId: v.id('sessions'), playbackSpeed: v.optional(v.number()) },
  handler: async (ctx, { sessionId, playbackSpeed }) => {
    const session = await authorizeSession(ctx, sessionId);

    if (session.sourceType !== 'live') {
      throw new Error(
        'Can create live transcription only for session with sourceType="live"',
      );
    }

    const current = await getCurrentTranscription(ctx, sessionId);
    if (current && !current.completedAt) {
      // Have an active transcription session already
      throw new Error(
        'An active transcription session already exists for this session',
      );
    }

    // Check if user has credits available for live transcription
    const balance = await calculateUserBalance(ctx, session.user);
    if (balance <= 0) {
      throw new ConvexError({
        message: 'Insufficient credits',
        required: 1,
      });
    }

    const transcriptionId = await ctx.db.insert('transcriptions', {
      session: sessionId,
    });

    await ctx.scheduler.runAfter(0, internal.transcribe.live.init, {
      sessionId,
      transcriptionId,
      playbackSpeed,
    });

    return transcriptionId;
  },
});

export const init = internalAction({
  args: {
    sessionId: v.id('sessions'),
    transcriptionId: v.id('transcriptions'),
    playbackSpeed: v.optional(v.number()),
  },
  handler: async (ctx, { sessionId, transcriptionId, playbackSpeed }) => {
    const { id: gladiaId, url } = await gladia.live.initiate(
      sessionId,
      transcriptionId,
      playbackSpeed,
    );
    await ctx.runMutation(internal.transcribe.update.afterStart, {
      transcriptionId,
      gladiaId,
      url,
    });
  },
});

/* Gladia callback handler
 * Callback URL format:
 * /transcription/live?session={sessionId}&transcription={transcriptionId}
 * */
export const callback = httpAction(async (ctx, request) => {
  try {
    const { sessionId, transcriptionId } = parseCallbackParams(request);
    const { event, payload } = (await request.json()) as CallbackLiveMessage;
    console.debug(
      `Received Gladia callback: session=${sessionId} transcription=${transcriptionId} gladiaId=${payload.session_id} event=${event}`,
      // `\npayload=${JSON.stringify(payload)}`
    );

    switch (event) {
      case 'live.transcript': {
        const { id, is_final, utterance } = payload.data;
        const caption = {
          session: sessionId,
          transcription: transcriptionId,
          utterance: id,
          final: is_final,
          start: utterance.start,
          end: utterance.end,
          language: utterance.language,
          text: utterance.text.trim(),
        };
        await ctx.runMutation(internal.caption.insert, {
          caption,
          upsert: !is_final,
        });
        break;
      }
      case 'live.end_session': {
        const transcription = await gladia.live.get(payload.session_id);
        await ctx.runMutation(internal.transcribe.update.metadata, {
          transcriptionId,
          completedAt: transcription.completed_at!,
          billingTime: transcription.result?.metadata.billing_time ?? 0,
        });
        break;
      }
    }
  } catch (error) {
    console.error('Error processing Gladia callback:', error);
  }

  return new Response('OK', { status: 200 });
});
