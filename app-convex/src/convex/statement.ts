import { v } from 'convex/values';

import { internal } from './_generated/api';
import type { Doc, Id } from './_generated/dataModel';
import { internalAction, internalMutation, internalQuery } from './_generated/server';

import { workflow } from './pipeline';

export const insert = internalMutation({
	args: { user: v.string(), session: v.id('sessions'), topic: v.string(), claim: v.string() },
	handler: async (ctx, statement): Promise<Id<'statements'>> => {
		return await ctx.db.insert('statements', statement);
	}
});

// Get a statement by ID
export const get = internalQuery({
	args: { statement: v.id('statements') },
	handler: async (ctx, { statement }) => {
		return await ctx.db.get(statement);
	}
});

export const list = internalQuery({
	args: { user: v.string(), session: v.id('sessions') },
	handler: async (ctx, { user, session }): Promise<Doc<'statements'>[]> => {
		return await ctx.db
			.query('statements')
			.withIndex('by_session', (q) => q.eq('user', user).eq('session', session))
			.collect();
	}
});

export const create = internalAction({
	args: { user: v.string(), session: v.id('sessions'), topic: v.string(), claim: v.string() },
	handler: async (ctx, statement): Promise<Doc<'statements'> | null> => {
		const duplicates = await ctx.runAction(internal.statement.duplicates.find, {
			user: statement.user,
			session: statement.session,
			claim: statement.claim
		});
		if (duplicates.length > 0) {
			console.log(`Discarding duplicate statement: '${statement.claim}'`);
			return null;
		}

		// Save statement
		const statementId = await ctx.runMutation(internal.statement.insert, statement);

		// Run fact check
		await workflow.start(ctx, internal.statement.check.run, {
			session: statement.session,
			statement: statementId,
			claim: statement.claim
		});

		return await ctx.runQuery(internal.statement.get, { statement: statementId });
	}
});
