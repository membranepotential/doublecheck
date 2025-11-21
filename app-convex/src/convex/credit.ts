import { TableAggregate } from '@convex-dev/aggregate';
import { v } from 'convex/values';
import { components } from './_generated/api';
import type { DataModel } from './_generated/dataModel';
import {
  internalMutation,
  mutation,
  query,
  type QueryCtx,
} from './_generated/server';
import { authComponent } from './auth';

/**
 * Aggregate for tracking total transcription runtime (in minutes) per user.
 *
 * This aggregate provides O(log(n)) lookups for user balance calculation,
 * replacing the O(n*m) nested loop that iterated through all sessions and transcriptions.
 *
 * Namespace: user ID (string)
 * Key: null (simple sum, no ordering needed)
 * SumValue: billing time in minutes
 */
export const transcriptionRuntimeByUser = new TableAggregate<{
  Namespace: string;
  Key: null;
  DataModel: DataModel;
  TableName: 'transcriptions';
}>(components.aggregateTranscriptionRuntime, {
  namespace: (doc) => doc.user ?? '__migrating__',
  sortKey: () => null,
  sumValue: (doc) => {
    // Only count completed transcriptions with gladiaId, billingTime, and user
    if (!doc.user || !doc.gladiaId || !doc.billingTime || !doc.completedAt) {
      return 0;
    }
    // Convert seconds to minutes to match existing calculation
    return doc.billingTime / 60;
  },
});

export const generate = internalMutation({
  args: { credit: v.number(), user: v.optional(v.string()) },
  handler: async (ctx, { credit, user }) => {
    return ctx.db.insert('credits', {
      user: user || '',
      credit: BigInt(credit),
    });
  },
});

export const redeem = mutation({
  args: { code: v.string() },
  handler: async (ctx, { code }) => {
    const user = await authComponent.getAuthUser(ctx);

    const id = ctx.db.normalizeId('credits', code);
    if (!id) {
      return { success: false };
    }

    const credit = await ctx.db.get(id);
    if (!credit || credit.user != '') {
      return { success: false };
    }

    await ctx.db.patch(id, { user: user._id });
    return { success: true, credits: credit.credit };
  },
});

export async function calculateUserBalance(ctx: QueryCtx, user: string) {
  const credits = await ctx.db
    .query('credits')
    .withIndex('by_user', (q) => q.eq('user', user))
    .collect();
  const totalCredit = credits.reduce(
    (sum, record) => sum + Number(record.credit),
    0,
  );

  // Use aggregate for O(log(n)) performance instead of O(n*m) nested loops
  const totalRuntime =
    (await transcriptionRuntimeByUser.sum(ctx, { namespace: user })) ?? 0;

  return totalCredit - totalRuntime;
}

export const balance = query({
  handler: async (ctx): Promise<number | null> => {
    const user = await authComponent.safeGetAuthUser(ctx);
    if (!user) {
      return null;
    }
    return await calculateUserBalance(ctx, user._id);
  },
});
