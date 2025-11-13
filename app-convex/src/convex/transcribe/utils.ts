import { internal } from '../_generated/api';
import type { Doc, Id } from '../_generated/dataModel';
import type { MutationCtx, QueryCtx } from '../_generated/server';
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
