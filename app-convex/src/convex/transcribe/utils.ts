import { v } from 'convex/values';

import { internal } from '../_generated/api';
import type { Doc, Id } from '../_generated/dataModel';
import { internalMutation, MutationCtx, QueryCtx } from '../_generated/server';
import { authComponent } from '../auth';

/* Authorize session access */
export async function authorizeSession(
  ctx: MutationCtx,
  sessionId: Id<'sessions'>,
) {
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

/* Update transcription when started processing */
export const updateStarted = internalMutation({
  args: {
    transcriptionId: v.id('transcriptions'),
    gladiaId: v.string(),
    url: v.optional(v.string()),
  },
  handler: async (ctx, { transcriptionId, gladiaId, url }) => {
    await ctx.db.patch(transcriptionId, { gladiaId, url });
  },
});

/* Update transcription when completed */
export const updateCompleted = internalMutation({
  args: {
    transcriptionId: v.id('transcriptions'),
    completedAt: v.number(),
    billingTime: v.number(),
  },
  handler: async (ctx, { transcriptionId, completedAt, billingTime }) => {
    await ctx.db.patch(transcriptionId, { completedAt, billingTime });
  },
});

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
