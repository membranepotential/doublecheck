import {
  paginationOptsValidator,
  PaginationResult,
  paginationResultValidator,
} from 'convex/server';
import { Infer, v } from 'convex/values';

import { internal } from './_generated/api';
import type { Doc, Id } from './_generated/dataModel';
import {
  internalMutation,
  internalQuery,
  mutation,
  query,
  type QueryCtx,
} from './_generated/server';

import { generateSessionName } from '../lib/utils/sessionNameGenerator';
import { authComponent } from './auth';
import { sessionSchema, vSourceType } from './schema';
import {
  calculateBillingTime,
  list as listTranscriptions,
} from './transcribe/utils';

export const create = mutation({
  args: { sourceType: vSourceType },
  returns: v.id('sessions'),
  handler: async (ctx, { sourceType }): Promise<Id<'sessions'>> => {
    const user = await authComponent.safeGetAuthUser(ctx);

    if (!user) {
      throw new Error('Unauthenticated');
    }

    const session = await ctx.runMutation(internal.session.insert, {
      user: user._id,
      sourceType,
    });

    return session;
  },
});

export const insert = internalMutation({
  args: { user: v.string(), sourceType: vSourceType },
  handler: async (ctx, { user, sourceType }) => {
    const sessionId = await ctx.db.insert('sessions', { user, sourceType });

    // Update the session with the generated name
    const sessionName = generateSessionName(sessionId);
    await ctx.db.patch(sessionId, { name: sessionName });

    return sessionId;
  },
});

export const delete_ = internalMutation({
  args: { id: v.id('sessions') },
  handler: async (ctx, { id }) => {
    const session = await ctx.db.get(id);
    if (!session) {
      throw new Error('Session not found ');
    }

    // Delete related statements
    const statements = await ctx.db
      .query('statements')
      .withIndex('by_session', (q) => q.eq('session', id))
      .collect();

    await Promise.all(
      statements.map(async (statement) => {
        await ctx.db.delete(statement._id);
      }),
    );

    // Delete related captions
    const captions = await ctx.db
      .query('captions')
      .withIndex('by_session', (q) => q.eq('session', id))
      .collect();

    await Promise.all(
      captions.map(async (caption) => {
        await ctx.db.delete(caption._id);
      }),
    );

    // Delete related transcriptions
    const transcriptions = await ctx.db
      .query('transcriptions')
      .withIndex('by_session', (q) => q.eq('session', id))
      .collect();

    await Promise.all(
      transcriptions.map(async (transcription) => {
        await ctx.db.delete(transcription._id);
      }),
    );

    // Delete usage records
    const usages = await ctx.db
      .query('usage')
      .withIndex('by_session', (q) => q.eq('session', id))
      .collect();

    await Promise.all(
      usages.map(async (usage) => {
        await ctx.db.delete(usage._id);
      }),
    );

    // Delete the session itself
    await ctx.db.delete(id);
  },
});

export const get = internalQuery({
  args: { session: v.id('sessions') },
  handler: async (ctx, args) => {
    const session = await ctx.db.get(args.session);
    if (!session) {
      throw new Error('Session not found');
    }
    return session;
  },
});

interface SessionView {
  _id: Id<'sessions'>;
  _creationTime: number;
  user: string;
  websocket?: string;
  state: 'running' | 'paused' | 'waiting' | 'transcribing' | 'completed';
  sourceType: 'live' | 'recording';
  duration: {
    elapsed: number;
    runningSince?: number;
  };
  statements: Doc<'statements'>[];
}

function getSessionState(
  sourceType: 'live' | 'recording',
  currentTranscription?: Doc<'transcriptions'>,
) {
  if (sourceType === 'live') {
    if (!currentTranscription || currentTranscription.completedAt) {
      return 'paused';
    } else {
      return 'running';
    }
  } else if (sourceType === 'recording') {
    if (!currentTranscription) {
      return 'waiting';
    } else if (currentTranscription && !currentTranscription.completedAt) {
      return 'transcribing';
    } else {
      return 'completed';
    }
  }
  throw new Error(`Invalid sourceType ${sourceType}`);
}

export const view = query({
  args: { sessionId: v.id('sessions') },
  handler: async (ctx, { sessionId }): Promise<SessionView> => {
    const user = await authComponent.getAuthUser(ctx);
    const session = await ctx.db.get(sessionId);

    if (!session || session.user !== user._id) {
      throw new Error('Session not found or access denied');
    }

    const transcriptions = await listTranscriptions(ctx, sessionId);
    const websocket = transcriptions?.[0]?.completedAt
      ? null
      : (transcriptions?.[0]?.url ?? null);
    const duration = await calculateBillingTime(ctx, sessionId);

    const statements = await ctx.db
      .query('statements')
      .withIndex('by_session', (q) => q.eq('session', sessionId))
      .order('desc')
      .collect();

    // Handle legacy sessions without sourceType
    const sourceType: 'live' | 'recording' = session.sourceType ?? 'live';
    const state = getSessionState(sourceType, transcriptions?.[0]);

    return {
      _id: session._id,
      _creationTime: session._creationTime,
      user: session.user,
      websocket: websocket || undefined,
      state,
      sourceType,
      duration,
      statements,
    };
  },
});

export const getByUser = query({
  args: {},
  handler: async (ctx, {}) => {
    const user = await authComponent.getAuthUser(ctx);
    return await ctx.db
      .query('sessions')
      .withIndex('by_user', (q) => q.eq('user', user._id))
      .order('desc')
      .collect();
  },
});

const enhancedSessionValidator = v.object({
  ...sessionSchema,
  _id: v.id('sessions'),
  _creationTime: v.number(),
  sourceType: vSourceType,
  statementCount: v.number(),
  topics: v.array(v.string()),
  displayName: v.string(),
  duration: v.number(),
});

export type EnhancedSession = Infer<typeof enhancedSessionValidator>;

async function enhanceSession(
  ctx: QueryCtx,
  session: Doc<'sessions'>,
): Promise<EnhancedSession> {
  const statements = await ctx.db
    .query('statements')
    .withIndex('by_session', (q) => q.eq('session', session._id))
    .collect();

  const topics = [...new Set(statements.map((s) => s.topic).filter(Boolean))]; // Unique topics only

  // Calculate actual duration from transcription billing time
  const duration = await calculateBillingTime(ctx, session._id);

  // Get session name or generate legacy fallback
  const displayName = session.name || generateSessionName(session._id);

  // Handle legacy sessions without sourceType
  const sourceType: 'live' | 'recording' = session.sourceType ?? 'live';

  return {
    ...session,
    sourceType,
    statementCount: statements.length,
    topics,
    displayName,
    duration: duration.elapsed,
  };
}

export const list = query({
  args: { paginationOpts: paginationOptsValidator },
  returns: paginationResultValidator(enhancedSessionValidator),
  handler: async (
    ctx,
    { paginationOpts },
  ): Promise<PaginationResult<EnhancedSession>> => {
    const user = await authComponent.safeGetAuthUser(ctx);
    if (!user) {
      return { page: [], continueCursor: '', isDone: true };
    }

    const results = await ctx.db
      .query('sessions')
      .withIndex('by_user', (q) => q.eq('user', user._id))
      .order('desc')
      .paginate(paginationOpts);

    const enhancedSessions = await Promise.all(
      results.page.map((session) => enhanceSession(ctx, session)),
    );

    return { ...results, page: enhancedSessions };
  },
});
