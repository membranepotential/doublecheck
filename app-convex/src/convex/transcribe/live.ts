import { ConvexError, v } from 'convex/values';

import gladia, { type CallbackLiveMessage } from '../../gladia';
import { internal } from '../_generated/api';
import { httpAction, internalAction, mutation } from '../_generated/server';
import { calculateUserBalance } from '../credit';
import { insert } from './update';
import {
  authorizeSession,
  getCurrentTranscription,
  parseCallbackParams,
} from './utils';

export const create = mutation({
  args: { sessionId: v.id('sessions'), playbackSpeed: v.optional(v.number()) },
  handler: async (ctx, { sessionId }) => {
    const session = await authorizeSession(ctx, sessionId);

    const current = await getCurrentTranscription(ctx, sessionId);
    if (current && !current.completedAt) {
      // Have an active transcription session already
      throw new ConvexError('Session has running transcription');
    }

    // Check if user has credits available for live transcription
    const balance = await calculateUserBalance(ctx, session.user);
    if (balance <= 0) {
      throw new ConvexError('Insufficient credits');
    }

    const transcriptionId = await insert(ctx, {
      user: session.user,
      session: sessionId,
    });

    await ctx.scheduler.runAfter(0, internal.transcribe.live.init, {
      sessionId,
      transcriptionId,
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
  handler: async (ctx, { sessionId, transcriptionId }) => {
    try {
      const { id: gladiaId, url } = await gladia.live.initiate(
        sessionId,
        transcriptionId,
      );

      await ctx.runMutation(internal.transcribe.update.afterStart, {
        transcriptionId,
        gladiaId,
        url,
      });
    } catch (error) {
      console.error('Error initiating Gladia live transcription:', error);
    }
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
        const completedAt = transcription.completed_at
          ? new Date(transcription.completed_at)
          : new Date();
        await ctx.runMutation(internal.transcribe.update.complete, {
          transcriptionId,
          completedAt: completedAt.getTime(),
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
