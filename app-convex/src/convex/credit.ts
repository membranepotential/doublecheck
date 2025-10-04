import { v } from 'convex/values';
import { internal } from './_generated/api';
import { internalQuery, mutation, query } from './_generated/server';
import { authComponent } from './auth';

export const add = mutation({
	args: { user: v.string(), credit: v.int64() },
	handler: async (ctx, { user, credit }) => {
		await ctx.db.insert('credits', { user, credit });
	}
});

export const redeem = mutation({
	args: { code: v.id('credits') },
	handler: async (ctx, { code }) => {
		const user = await authComponent.getAuthUser(ctx);

		const credit = await ctx.db.get(code);
		if (credit?.user == '') {
			await ctx.db.patch(code, { user: user._id });
		} else {
			throw new Error('Invalid or already redeemed code');
		}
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
			const runtime = Math.ceil((end - session._creationTime) / 60000);
			return sum + runtime;
		}, 0);

		return totalCredit - totalRuntime;
	}
});

export const balance = query({
	args: {},
	handler: async (ctx, {}): Promise<number> => {
		const user = await authComponent.getAuthUser(ctx);
		return await ctx.runQuery(internal.credit.internalBalance, { user: user._id });
	}
});
