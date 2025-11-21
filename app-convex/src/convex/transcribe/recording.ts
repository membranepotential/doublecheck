import { ConvexError, v } from 'convex/values';

import gladia, { type CallbackRecordedMessage } from '../../gladia';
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
  args: {
    sessionId: v.id('sessions'),
    audioUrl: v.string(),
    audioDurationSeconds: v.number(),
  },
  handler: async (ctx, { sessionId, audioUrl, audioDurationSeconds }) => {
    const session = await authorizeSession(ctx, sessionId);

    if (session.sourceType !== 'recording') {
      throw Error(
        'Can create recorded transcription only for session with sourceType="recording"',
      );
    }

    const current = await getCurrentTranscription(ctx, sessionId);
    if (current) {
      // Already transcribed
      throw new Error('A transcription already exists for this session');
    }

    // Check if user has sufficient credits for the audio duration
    const balance = await calculateUserBalance(ctx, session.user);
    const requiredCreditsMinutes = audioDurationSeconds / 60;

    if (balance < requiredCreditsMinutes) {
      throw new ConvexError({
        message: 'Insufficient credits',
        required: Math.ceil(requiredCreditsMinutes),
      });
    }

    const transcriptionId = await insert(ctx, {
      user: session.user,
      session: sessionId,
      audioDuration: audioDurationSeconds,
    });

    await ctx.scheduler.runAfter(0, internal.transcribe.recording.init, {
      sessionId,
      transcriptionId,
      audioUrl,
    });

    return transcriptionId;
  },
});

export const init = internalAction({
  args: {
    sessionId: v.id('sessions'),
    transcriptionId: v.id('transcriptions'),
    audioUrl: v.string(),
  },
  handler: async (ctx, { sessionId, transcriptionId, audioUrl }) => {
    const { id: gladiaId } = await gladia.recorded.initiate(
      sessionId,
      transcriptionId,
      audioUrl,
    );
    await ctx.runMutation(internal.transcribe.update.afterStart, {
      transcriptionId,
      gladiaId,
    });
  },
});

export const callback = httpAction(async (ctx, request) => {
  try {
    const { sessionId, transcriptionId } = parseCallbackParams(request);
    const message = (await request.json()) as CallbackRecordedMessage;

    switch (message.event) {
      case 'transcription.success': {
        const { full_transcript, languages, utterances } =
          message.payload.transcription!;

        if (utterances.length > 0) {
          const start = utterances[0].start;
          const end = utterances[utterances.length - 1].end;
          const languageList = languages.join(',');
          const caption = {
            session: sessionId,
            transcription: transcriptionId,
            final: true,
            start,
            end,
            language: languageList,
            text: full_transcript.trim(),
          };
          await ctx.runMutation(internal.caption.insert, {
            caption,
            upsert: false,
          });

          const transcription = await gladia.recorded.get(message.id);
          await ctx.runMutation(internal.transcribe.update.metadata, {
            transcriptionId,
            completedAt: transcription.completed_at!,
            billingTime: transcription.result?.metadata.billing_time ?? 0,
          });
        }

        break;
      }
      case 'transcription.error': {
        break;
      }
    }
  } catch (error) {
    console.error('Error processing Gladia callback:', error);
  }

  return new Response('OK', { status: 200 });
});
