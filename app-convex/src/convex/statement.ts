import { ConvexError, v } from 'convex/values';

import { internal } from './_generated/api';
import type { Doc, Id } from './_generated/dataModel';
import {
  internalMutation,
  internalQuery,
  query,
  type MutationCtx,
} from './_generated/server';

export type Statement = Doc<'statements'>;

async function create(
  ctx: MutationCtx,
  session: Id<'sessions'>,
  { topic, claim, before }: { topic: string; claim: string; before: number },
) {
  const statementId = await ctx.db.insert('statements', {
    session,
    topic,
    claim,
    before,
  });
  await ctx.scheduler.runAfter(0, internal.agents.check.run, {
    sessionId: session,
    statementId,
    claim,
  });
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
    for (const statement of statements) {
      await create(ctx, session, { ...statement, before });
    }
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
  args: { user: v.optional(v.string()), session: v.id('sessions') },
  handler: async (ctx, { user, session }): Promise<Doc<'statements'>[]> => {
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
    factual: v.union(
      v.literal('confirmed'),
      v.literal('refuted'),
      v.literal('uncertain'),
    ),
    conclusion: v.string(),
    sources: v.array(
      v.object({
        url: v.string(),
        summary: v.string(),
        corroboration: v.union(
          v.literal('confirms'),
          v.literal('refutes'),
          v.literal('uncertain'),
        ),
      }),
    ),
  },
  handler: async (ctx, { statementId, ...check }) => {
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
