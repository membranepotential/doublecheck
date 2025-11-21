import { v } from 'convex/values';

import { internal } from '../_generated/api';
import type { Doc, Id } from '../_generated/dataModel';
import {
  internalQuery,
  type MutationCtx,
  type QueryCtx,
} from '../_generated/server';
import { authComponent } from '../auth';

/* Authorize session access */
export async function authorizeSession(
  ctx: MutationCtx,
  sessionId: Id<'sessions'>,
): Promise<Doc<'sessions'>> {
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

  return session;
}

/**
 * Get the current transcription for a given session.
 */
export async function getCurrentTranscription(
  ctx: QueryCtx,
  sessionId: Id<'sessions'>,
): Promise<Doc<'transcriptions'> | null> {
  return await ctx.db
    .query('transcriptions')
    .withIndex('by_session', (q) => q.eq('session', sessionId))
    .order('desc')
    .first();
}

/* List all transcriptions for a given session */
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

/* Calculate total billing time in seconds for all transcriptions in a session
 * Returns elapsed time and runningSince timestamp (if any transcription is still running)
 */
export async function calculateBillingTime(
  ctx: QueryCtx,
  sessionId: Id<'sessions'>,
): Promise<{ elapsed: number; runningSince?: number }> {
  const transcriptions = await list(ctx, sessionId);

  const elapsed = transcriptions.reduce((sum, transcription) => {
    if (!transcription.completedAt) {
      // Skip running transcription
      return sum;
    }
    const billingTime = transcription.completedAt - transcription._creationTime;
    return sum + billingTime / 1000;
  }, 0);

  const running = transcriptions.find((t) => !t.completedAt);
  const runningSince = running ? running._creationTime : undefined;

  return { elapsed, runningSince };
}

/* Extract callback parameters from request */
export function parseCallbackParams(request: Request) {
  const params = new URL(request.url).searchParams;

  const sessionId = params.get('session') as Id<'sessions'> | null;
  if (!sessionId) {
    throw Error('Missing session');
  }

  const transcriptionId = params.get(
    'transcription',
  ) as Id<'transcriptions'> | null;
  if (!transcriptionId) {
    throw Error('Missing transcription');
  }

  return { sessionId, transcriptionId };
}

/* Estimate current transcription speed */
export const estimateTranscriptionSpeed = internalQuery({
  args: { lookback: v.optional(v.number()) },
  handler: async (ctx, { lookback }) => {
    lookback = lookback ?? 10;
    if (lookback <= 0) {
      throw new Error('Lookback must be positive');
    }

    let audioDuration = 0;
    let processingTime = 0;
    let n = 0;

    const transcriptions = ctx.db.query('transcriptions').order('desc');
    for await (const transcription of transcriptions) {
      if (transcription.audioDuration && transcription.completedAt) {
        audioDuration += transcription.audioDuration;
        processingTime +=
          (transcription.completedAt - transcription._creationTime) / 1000;

        n += 1;
        if (n >= lookback) {
          break;
        }
      }
    }

    return audioDuration / processingTime;
  },
});
