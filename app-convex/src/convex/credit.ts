import { v } from 'convex/values';
import { internal } from './_generated/api';
import { internalMutation, internalQuery, mutation, query } from './_generated/server';
import { authComponent } from './auth';

export const add = mutation({
	args: { user: v.string(), credit: v.int64() },
	handler: async (ctx, { user, credit }) => {
		await ctx.db.insert('credits', { user, credit });
	}
});

export const generate = internalMutation({
	args: { credit: v.number() },
	handler: async (ctx, { credit }) => {
		return ctx.db.insert('credits', { user: '', credit: BigInt(credit) });
	}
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
	}
});

export const internalBalance = internalQuery({
	args: { user: v.string() },
	handler: async (ctx, { user }): Promise<number> => {
		const credits = await ctx.db
			.query('credits')
			.withIndex('by_user', (q) => q.eq('user', user))
			.collect();
		const totalCredit = credits.reduce((sum, record) => sum + Number(record.credit), 0);

		const sessions = await ctx.db
			.query('sessions')
			.withIndex('by_user', (q) => q.eq('user', user))
			.collect();
		const now = Date.now();
		const totalRuntime = sessions.reduce((sum, session) => {
			const end = session.stopped ?? now;
			const runtime = (end - session._creationTime) / 60000;
			return sum + runtime;
		}, 0);

		return totalCredit - totalRuntime;
	}
});

export const balance = query({
	args: {},
	handler: async (ctx, {}): Promise<number> => {
		const user = await authComponent.safeGetAuthUser(ctx);
		if (!user) {
			return 0;
		}

		return await ctx.runQuery(internal.credit.internalBalance, { user: user._id });
	}
});
