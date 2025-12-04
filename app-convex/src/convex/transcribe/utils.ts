import { ConvexError, v } from 'convex/values';

import { internal } from '../_generated/api';
import type { Doc, Id } from '../_generated/dataModel';
import {
  internalQuery,
  type MutationCtx,
  type QueryCtx,
} from '../_generated/server';
import { authComponent } from '../auth';

import { update } from './update';

/* Authorize session access */
export async function authorizeSession(
  ctx: MutationCtx,
  sessionId: Id<'sessions'>,
): Promise<Doc<'sessions'>> {
  const user = await authComponent.safeGetAuthUser(ctx);
  if (!user) {
    throw new ConvexError('Unauthorized');
  }

  const session = await ctx.runQuery(internal.session.get, {
    session: sessionId,
  });
  if (!session || session.user !== user._id) {
    throw new ConvexError('Session not found');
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

export const currentTranscriptionQuery = internalQuery({
  args: { sessionId: v.id('sessions') },
  handler: async (ctx, { sessionId }) => {
    return await getCurrentTranscription(ctx, sessionId);
  },
});

export const get = internalQuery({
  args: { transcriptionId: v.id('transcriptions') },
  handler: async (ctx, { transcriptionId }) => {
    return await ctx.db.get(transcriptionId);
  },
});

/* Stop transcription session */
export async function stop(
  ctx: MutationCtx,
  transcriptionId: Id<'transcriptions'>,
) {
  await update(ctx, transcriptionId, { url: undefined });
}

/* List all transcriptions for a given session, ordered from late to early */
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

/* List running transcriptions for a user */
export async function listRunning(ctx: QueryCtx, user: string) {
  return await ctx.db
    .query('transcriptions')
    .withIndex('by_user', (q) => q.eq('user', user))
    .filter((q) =>
      q.and(
        q.eq(q.field('completedAt'), undefined),
        q.neq(q.field('gladiaId'), undefined),
      ),
    )
    .collect();
}

/* Calculate total billing time in seconds for all transcriptions in a session
 * Returns elapsed time in seconds and runningSince timestamp if a transcription is still running
 */
export async function calculateBillingTime(
  transcriptions: Doc<'transcriptions'>[],
): Promise<{ elapsed: number; runningSince?: number }> {
  const elapsed = transcriptions.reduce(
    (sum, { billingTime }) => sum + (billingTime ?? 0),
    0,
  );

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
