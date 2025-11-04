import { v } from 'convex/values';

import { internal } from './_generated/api';
import type { Doc, Id } from './_generated/dataModel';
import {
  httpAction,
  internalAction,
  internalMutation,
  internalQuery,
  mutation,
  type QueryCtx,
} from './_generated/server';

import { authComponent } from './auth';
import gladia, { type CallbackLiveMessage } from '../gladia';

/**
 * Get the current transcription for a given session.
 */
export async function getCurrent(
  ctx: QueryCtx,
  sessionId: Id<'sessions'>,
): Promise<Doc<'transcriptions'> | null> {
  return await ctx.db
    .query('transcriptions')
    .withIndex('by_session', (q) => q.eq('session', sessionId))
    .order('desc')
    .first();
}

export async function list(
  ctx: QueryCtx,
  sessionId: Id<'sessions'>,
): Promise<Doc<'transcriptions'>[]> {
  return await ctx.db
    .query('transcriptions')
    .withIndex('by_session', (q) => q.eq('session', sessionId))
    .order('desc')
    .collect();
}

export const create = mutation({
  args: { sessionId: v.id('sessions') },
  handler: async (ctx, { sessionId }): Promise<Id<'transcriptions'>> => {
    const user = await authComponent.getAuthUser(ctx);
    if (!user) {
      throw new Error('Unauthorized');
    }

    const session = await ctx.runQuery(internal.session.get, {
      session: sessionId,
    });
    if (!session || session.user !== user._id) {
      throw new Error('Session not found or access denied');
    }

    const current = await getCurrent(ctx, sessionId);
    if (current && !current.completedAt) {
      // Have an active transcription session already
      throw new Error(
        'An active transcription session already exists for this session',
      );
    }

    const transcriptionId = await ctx.db.insert('transcriptions', {
      session: sessionId,
    });

    await ctx.scheduler.runAfter(0, internal.transcription.initGladiaLive, {
      sessionId,
      transcriptionId,
    });

    return transcriptionId;
  },
});

export const initGladiaLive = internalAction({
  args: {
    sessionId: v.id('sessions'),
    transcriptionId: v.id('transcriptions'),
  },
  handler: async (ctx, { sessionId, transcriptionId }) => {
    const { id: gladiaId, url } = await gladia.live.initiate(
      sessionId,
      transcriptionId,
    );
    await ctx.runMutation(internal.transcription.updateGladiaData, {
      transcriptionId,
      gladiaId,
      url,
    });
  },
});

export const updateGladiaData = internalMutation({
  args: {
    transcriptionId: v.id('transcriptions'),
    gladiaId: v.string(),
    url: v.string(),
  },
  handler: async (ctx, { transcriptionId, gladiaId, url }) => {
    await ctx.db.patch(transcriptionId, { gladiaId, url });
  },
});

export const websocket = internalQuery({
  args: { sessionId: v.id('sessions') },
  handler: async (ctx, { sessionId }): Promise<string | null> => {
    const transcription = await getCurrent(ctx, sessionId);

    if (!transcription || transcription.completedAt) {
      return null;
    }

    return transcription.url ?? null;
  },
});

export const updateCompletedData = internalMutation({
  args: {
    transcriptionId: v.id('transcriptions'),
    completedAt: v.number(),
    billingTime: v.number(),
  },
  handler: async (ctx, { transcriptionId, completedAt, billingTime }) => {
    await ctx.db.patch(transcriptionId, { completedAt, billingTime });
  },
});

export const callback = httpAction(async (ctx, request) => {
  const params = new URL(request.url).searchParams;
  const sessionId = params.get('session') as Id<'sessions'> | null;
  const transcriptionId = params.get(
    'transcription',
  ) as Id<'transcriptions'> | null;

  if (!sessionId) {
    return new Response('Missing session', { status: 400 });
  }
  if (!transcriptionId) {
    return new Response('Missing transcription', { status: 400 });
  }

  const { event, payload } = (await request.json()) as CallbackLiveMessage;

  console.debug(
    `Received Gladia callback: session=${sessionId} transcription=${transcriptionId} gladiaId=${payload.session_id} event=${event}`,
    // `\npayload=${JSON.stringify(payload)}`
  );

  try {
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
        try {
          const transcription = await gladia.live.get(payload.session_id);
          await ctx.runMutation(internal.transcription.updateCompletedData, {
            transcriptionId,
            completedAt: transcription.completed_at!.getTime(),
            billingTime: transcription.result?.metadata.billing_time ?? 0,
          });
        } catch (error) {
          console.error('Error fetching transcription data:', error);
          return new Response(`Error fetching transcription data: ${error}`, {
            status: 500,
          });
        }

        break;
      }
    }
  } catch (error) {
    console.error('Error processing Gladia callback:', error);
  }

  return new Response('OK', { status: 200 });
});
