import { ConvexError, v } from 'convex/values';

import { internal } from './_generated/api';
import type { Doc, Id } from './_generated/dataModel';
import {
  internalMutation,
  internalQuery,
  mutation,
  query,
} from './_generated/server';

import { authComponent } from './auth';
import { calculateUserBalance } from './credit';
import { vSourceType } from './schema';
import { list as listTranscriptions } from './transcribe/utils';

export const create = mutation({
  args: { sourceType: vSourceType },
  returns: v.id('sessions'),
  handler: async (ctx, { sourceType }): Promise<Id<'sessions'>> => {
    const user = await authComponent.safeGetAuthUser(ctx);
    if (!user) {
      throw new Error('Unauthenticated');
    }

    const credit = await calculateUserBalance(ctx, user._id);
    if (credit <= 0) {
      throw new ConvexError({
        message: 'Insufficient credits',
        required: 1,
      });
    }

    const session = await ctx.runMutation(internal.session.insert, {
      user: user._id,
      sourceType,
    });
    await ctx.runMutation(internal.pipeline.create, { session });

    return session;
  },
});

export const insert = internalMutation({
  args: { user: v.string(), sourceType: vSourceType },
  handler: async (ctx, { user, sourceType }) => {
    return await ctx.db.insert('sessions', { user, sourceType });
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
    runningSince: number | null;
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
    const runningSince = websocket ? transcriptions?.[0]._creationTime : null;
    const elapsed = transcriptions.reduce((sum, t) => {
      if (t.completedAt) {
        sum += t.completedAt - t._creationTime;
      }
      return sum;
    }, 0);

    const statements = await ctx.db
      .query('statements')
      .withIndex('by_session', (q) => q.eq('session', sessionId))
      .order('desc')
      .collect();

    const sourceType = session.sourceType ?? 'live';
    const state = getSessionState(sourceType, transcriptions?.[0]);

    return {
      _id: session._id,
      _creationTime: session._creationTime,
      user: session.user,
      websocket: websocket || undefined,
      state,
      sourceType,
      duration: {
        elapsed,
        runningSince,
      },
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

export const getWithTopics = query({
  args: { limit: v.optional(v.number()), offset: v.optional(v.number()) },
  handler: async (ctx, { limit = 10, offset = 0 }) => {
    const user = await authComponent.safeGetAuthUser(ctx);
    if (!user) {
      return { sessions: [], total: 0, hasMore: false };
    }

    const sessions = await ctx.db
      .query('sessions')
      .withIndex('by_user', (q) => q.eq('user', user._id))
      .order('desc')
      .collect();

    const paginatedSessions = sessions.slice(offset, offset + limit);

    // Get topics for each session
    const sessionsWithTopics = await Promise.all(
      paginatedSessions.map(async (session) => {
        const statements = await ctx.db
          .query('statements')
          .withIndex('by_session', (q) => q.eq('session', session._id))
          .collect();

        const topics = [
          ...new Set(statements.map((s) => s.topic).filter(Boolean)),
        ]; // Unique topics only

        return {
          ...session,
          topics,
        };
      }),
    );

    return {
      sessions: sessionsWithTopics,
      total: sessions.length,
      hasMore: offset + limit < sessions.length,
    };
  },
});
