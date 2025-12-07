import type { PaginationOptions, PaginationResult } from 'convex/server';
import { ConvexError, type Infer, v } from 'convex/values';

import type { Doc, Id } from '../_generated/dataModel';
import type { QueryCtx } from '../_generated/server';

import { authComponent } from '../auth';
import { statementSchema, vSourceType } from '../schema';
import {
  calculateBillingTime,
  list as listTranscriptions,
} from '../transcribe/utils';
import { generateSessionName } from './sessionNameGenerator';
import { Statement } from '../types';

export const statementViewValidator = v
  .object(statementSchema)
  .pick('topic', 'claim', 'before', 'check')
  .extend({
    _id: v.id('statements'),
    state: v.union(
      v.literal('ignore'),
      v.literal('pending'),
      v.literal('completed'),
    ),
  });

export const sessionViewValidator = v.object({
  _id: v.id('sessions'),
  _creationTime: v.number(),
  name: v.string(),
  sourceType: vSourceType,
  state: v.union(
    v.literal('running'),
    v.literal('paused'),
    v.literal('completed'),
  ),
  websocket: v.optional(v.string()),
  duration: v.object({
    elapsed: v.number(),
    runningSince: v.optional(v.number()),
  }),
  statements: v.array(statementViewValidator),
});

export type StatementView = Infer<typeof statementViewValidator>;
export type SessionView = Infer<typeof sessionViewValidator>;

function transformStatement(statement: Statement): StatementView {
  const { _id, topic, claim, before, checkStarted, check } = statement;
  const state = check ? 'completed' : checkStarted ? 'pending' : 'ignore';
  return {
    _id,
    topic,
    claim,
    before,
    check,
    state,
  };
}

function getSessionState(
  sourceType: 'live' | 'recording',
  currentTranscription?: Doc<'transcriptions'>,
) {
  if (!currentTranscription || currentTranscription.completedAt) {
    if (sourceType === 'recording') {
      return 'completed';
    } else {
      return 'paused';
    }
  } else {
    return 'running';
  }
}

/* Load additional data and compute fields for session view */
async function extendSessionView(
  ctx: QueryCtx,
  session: Doc<'sessions'>,
): Promise<SessionView> {
  const statements = await ctx.db
    .query('statements')
    .withIndex('by_session', (q) => q.eq('session', session._id))
    .order('desc')
    .collect();
  const statementViews = statements.map(transformStatement);

  const transcriptions = await listTranscriptions(ctx, session._id);
  const websocket = transcriptions?.[0]?.completedAt
    ? undefined
    : transcriptions?.[0]?.url;

  // Calculate actual duration from transcription billing time
  const duration = await calculateBillingTime(transcriptions);

  // Get session name or generate legacy fallback
  const name = session.name || generateSessionName(session._id);

  // Handle legacy sessions without sourceType
  const sourceType: 'live' | 'recording' = session.sourceType ?? 'live';

  // Computed session state
  const state = getSessionState(sourceType, transcriptions?.[0]);

  return {
    _id: session._id,
    _creationTime: session._creationTime,
    name,
    sourceType,
    state,
    websocket,
    duration,
    statements: statementViews,
  };
}

/* View a single session */
export async function viewSession(
  ctx: QueryCtx,
  sessionId: Id<'sessions'>,
): Promise<SessionView> {
  const user = await authComponent.getAuthUser(ctx);

  const session = await ctx.db.get(sessionId);
  if (!session || session.user !== user._id) {
    throw new Error('Session not found or access denied');
  }

  const sessionView = await extendSessionView(ctx, session);
  return sessionView;
}

/* List paginated session views */
export async function listSessions(
  ctx: QueryCtx,
  paginationOpts: PaginationOptions,
): Promise<PaginationResult<SessionView>> {
  const user = await authComponent.safeGetAuthUser(ctx);
  if (!user) {
    throw new ConvexError('Unauthorized');
  }

  const results = await ctx.db
    .query('sessions')
    .withIndex('by_user', (q) => q.eq('user', user._id))
    .order('desc')
    .paginate(paginationOpts);

  const sessions = await Promise.all(
    results.page.map((session) => extendSessionView(ctx, session)),
  );

  // Filter empty sessions
  const nonEmptySessions = sessions.filter(
    (session) => session.statements.length > 0,
  );

  return { ...results, page: nonEmptySessions };
}
