import { v } from 'convex/values';

import type { Id } from './_generated/dataModel';
import {
  internalMutation,
  internalQuery,
  mutation,
  query,
} from './_generated/server';
import { authComponent } from './auth';
import { vSourceType } from './schema';
import {
  sessionViewValidator,
  viewSession,
  listSessions,
} from './session/view';
import {
  paginationOptsValidator,
  paginationResultValidator,
} from 'convex/server';

export const create = mutation({
  args: { sourceType: vSourceType },
  returns: v.id('sessions'),
  handler: async (ctx, { sourceType }): Promise<Id<'sessions'>> => {
    const user = await authComponent.getAuthUser(ctx);
    return await ctx.db.insert('sessions', {
      user: user._id,
      sourceType,
    });
  },
});

export const updateName = internalMutation({
  args: { sessionId: v.id('sessions'), name: v.string() },
  handler: async (ctx, { sessionId, name }) => {
    await ctx.db.patch(sessionId, { name });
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

export const getByUser = query({
  handler: async (ctx) => {
    const user = await authComponent.getAuthUser(ctx);
    return await ctx.db
      .query('sessions')
      .withIndex('by_user', (q) => q.eq('user', user._id))
      .order('desc')
      .collect();
  },
});

export const view = query({
  args: { sessionId: v.id('sessions') },
  returns: sessionViewValidator,
  handler: (ctx, { sessionId }) => viewSession(ctx, sessionId),
});

export const list = query({
  args: { paginationOpts: paginationOptsValidator },
  returns: paginationResultValidator(sessionViewValidator),
  handler: (ctx, { paginationOpts }) => listSessions(ctx, paginationOpts),
});
