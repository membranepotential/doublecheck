import { ConvexError, v } from 'convex/values';

import type { Doc, Id } from './_generated/dataModel';
import { internalMutation, internalQuery, query } from './_generated/server';

export const insert = internalMutation({
  args: {
    session: v.id('sessions'),
    topic: v.string(),
    claim: v.string(),
  },
  handler: async (ctx, statement): Promise<Id<'statements'>> => {
    return await ctx.db.insert('statements', statement);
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
      .collect();
  },
});

// Public query to get a statement by ID (for the /check/[statement_id] route)
export const getById = query({
  args: { statementId: v.id('statements') },
  returns: v.union(
    v.object({
      _id: v.id('statements'),
      _creationTime: v.number(),
      session: v.id('sessions'),
      topic: v.string(),
      claim: v.string(),
      check: v.optional(
        v.object({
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
        }),
      ),
    }),
    v.null(),
  ),
  handler: async (ctx, { statementId }) => {
    return await ctx.db.get(statementId);
  },
});

export const updateCheck = internalMutation({
  args: {
    statement: v.id('statements'),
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
  handler: async (ctx, { statement, ...check }) => {
    await ctx.db.patch(statement, { check });
  },
});
