import { ConvexError, v } from 'convex/values';

import type { Doc, Id } from './_generated/dataModel';
import {
  internalMutation,
  internalQuery,
  query,
  type MutationCtx,
} from './_generated/server';

import { scheduleEditing } from './agents/statementEnhancer';
import { factCheckSchema } from './schema';

async function create(
  ctx: MutationCtx,
  session: Id<'sessions'>,
  { topic, claim, before }: { topic: string; claim: string; before: number },
) {
  return await ctx.db.insert('statements', {
    session,
    topic,
    claim,
    before,
  });
  await scheduleFactCheck(ctx, statementId);
  return statementId;
}

export const createMany = internalMutation({
  args: {
    session: v.id('sessions'),
    before: v.number(),
    statements: v.array(
      v.object({
        topic: v.string(),
        claim: v.string(),
      }),
    ),
  },
  handler: async (ctx, { session, before, statements }) => {
    await Promise.all(
      statements.map(({ topic, claim }) =>
        create(ctx, session, { topic, claim, before }),
      ),
    );

    // Trigger the statement improver
    await scheduleEditing(ctx, session);
  },
});

// Get a statement by ID
export const get = query({
  args: { statement: v.string() },
  handler: async (ctx, { statement }) => {
    const id = ctx.db.normalizeId('statements', statement);
    if (!id) {
      throw new ConvexError('Statement not found');
    }
    return await ctx.db.get(id);
  },
});

export const list = internalQuery({
  args: { session: v.id('sessions') },
  handler: async (ctx, { session }): Promise<Doc<'statements'>[]> => {
    return await ctx.db
      .query('statements')
      .withIndex('by_session', (q) => q.eq('session', session))
      .order('desc')
      .collect();
  },
});

export const updateCheck = internalMutation({
  args: {
    statementId: v.id('statements'),
    check: v.object(factCheckSchema),
  },
  handler: async (ctx, { statementId, check }) => {
    await ctx.db.patch(statementId, { check });
  },
});

export const getRecent = query({
  args: { limit: v.optional(v.number()) },
  handler: async (ctx, { limit = 8 }): Promise<Doc<'statements'>[]> => {
    return await ctx.db
      .query('statements')
      .filter((q) => q.neq(q.field('check'), undefined))
      .order('desc')
      .take(limit);
  },
});
