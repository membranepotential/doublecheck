import { v } from 'convex/values';
import {
  internalMutation,
  mutation,
  query,
  type QueryCtx,
} from './_generated/server';
import { authComponent } from './auth';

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

  let totalRuntime = 0;
  const now = Date.now();

  const sessions = ctx.db
    .query('sessions')
    .withIndex('by_user', (q) => q.eq('user', user));
  for await (const { _id } of sessions) {
    const transcriptions = ctx.db
      .query('transcriptions')
      .withIndex('by_session', (q) => q.eq('session', _id));

    for await (const transcription of transcriptions) {
      if (!transcription.gladiaId) {
        // Ignore transcriptions that were never started
        continue;
      }

      totalRuntime +=
        (transcription.billingTime ??
          (now - transcription._creationTime) / 1000) / 60;
    }
  }

  return totalCredit - totalRuntime;
}

export const balance = query({
  args: {},
  handler: async (ctx, {}): Promise<number | null> => {
    const user = await authComponent.safeGetAuthUser(ctx);
    if (!user) {
      return null;
    }
    return await calculateUserBalance(ctx, user._id);
  },
});
