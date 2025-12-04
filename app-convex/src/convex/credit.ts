import { TableAggregate } from '@convex-dev/aggregate';
import { v } from 'convex/values';

import { components, internal } from './_generated/api';
import type { DataModel } from './_generated/dataModel';
import {
  internalMutation,
  internalQuery,
  mutation,
  query,
  type MutationCtx,
  type QueryCtx,
} from './_generated/server';

import { authComponent } from './auth';
import { migrations } from './migrations';
import {
  listRunning as listRunningTranscriptions,
  stop as stopTranscription,
} from './transcribe/utils';
import rateLimiter from './rateLimiter';

/**
 * Aggregate for tracking total transcription runtime (in minutes) per user.
 *
 * This aggregate provides O(log(n)) lookups for user balance calculation,
 * replacing the O(n*m) nested loop that iterated through all sessions and transcriptions.
 *
 * Namespace: user ID (string)
 * SumValue: billing time in minutes
 */
export const transcriptionRuntimeByUser = new TableAggregate<{
  Namespace: string;
  Key: number;
  DataModel: DataModel;
  TableName: 'transcriptions';
}>(components.aggregateTranscriptionRuntime, {
  namespace: (doc) => doc.user,
  sortKey: (doc) => doc._creationTime,
  sumValue: (doc) => {
    // Only count completed transcriptions with billingTime
    if (!doc.completedAt || !doc.billingTime) {
      return 0;
    }

    // TODO: We dont want to rely on Gladia to give us a good billingTime.
    // At the same time, if we transcribe with higher speed, the gladia billing time will exceed the transcription duration.
    // For live transcription, we can use transcription duration.
    // For file transcription, we should multiply the transcription duration by the playback speed.
    // We cannot use audioDuration, as the user might abort the transcription
    return doc.billingTime / 60;
  },
});

/* Clear and rebuild the transcription runtime aggregate */
export const resetAggregate = internalMutation({
  handler: async (ctx) => {
    await transcriptionRuntimeByUser.clearAll(ctx);
    await migrations.runOne(
      ctx,
      internal.migrations.backfillTranscriptionRuntimeAggregate,
      { cursor: null },
    );
  },
});

/* Generate a credit code */
export const generate = internalMutation({
  args: { credit: v.number(), user: v.optional(v.string()) },
  handler: async (ctx, { credit, user }) => {
    return ctx.db.insert('credits', {
      user: user || '',
      credit: BigInt(credit),
    });
  },
});

/* Redeem a credit code */
export const redeem = mutation({
  args: { code: v.string() },
  handler: async (ctx, { code }) => {
    const user = await authComponent.safeGetAuthUser(ctx);
    if (!user) {
      return { success: false };
    }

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

/* Get total credit for a user */
export const totalCredit = internalQuery({
  args: { user: v.string() },
  handler: async (ctx, { user }): Promise<bigint> => {
    const credits = await ctx.db
      .query('credits')
      .withIndex('by_user', (q) => q.eq('user', user))
      .collect();
    return credits.reduce((sum, record) => sum + record.credit, 0n);
  },
});

/* Calculate the static credit balance in minutes from the completed transcriptions of user */
export async function calculateUserBalance(
  ctx: QueryCtx,
  user: string,
): Promise<number> {
  const totalCredit = await ctx.runQuery(internal.credit.totalCredit, { user });
  const totalRuntime = await transcriptionRuntimeByUser.sum(ctx, {
    namespace: user,
  });
  return Number(totalCredit) - (totalRuntime ?? 0);
}

/* Get current user's balance */
export const balance = query({
  handler: async (ctx): Promise<number | null> => {
    const user = await authComponent.safeGetAuthUser(ctx);
    if (!user) {
      return null;
    }
    return await calculateUserBalance(ctx, user._id);
  },
});

/* Check remaining credits including running transcriptions.
 * If user is out of credits, stop all running transcriptions.
 */
export async function checkRemainingCredits(ctx: MutationCtx, user: string) {
  const running = await listRunningTranscriptions(ctx, user);

  // Calculate total runtime of running transcriptions in minutes
  const now = Date.now();
  const runtime =
    running.reduce((sum, { _creationTime }) => sum + (now - _creationTime), 0) /
    60000;

  const balance = await calculateUserBalance(ctx, user);
  return { runtime, balance };
}

export const watchRemainingCredits = internalMutation({
  args: { user: v.string() },
  handler: async (ctx, { user }) => {
    // limit to once per minute per user
    const { ok } = await rateLimiter.limit(ctx, 'balanceCheck', { key: user });
    if (!ok) {
      return;
    }

    const { runtime, balance } = await checkRemainingCredits(ctx, user);

    if (runtime >= balance) {
      // Stop running transcriptions
      console.debug(
        `Runtime ${runtime.toFixed(3)} >= balance ${balance.toFixed(3)}, stopping transcriptions`,
      );
      const running = await listRunningTranscriptions(ctx, user);
      await Promise.all(
        running.map((transcription) =>
          stopTranscription(ctx, transcription._id),
        ),
      );
    }

    return { runtime, balance };
  },
});
