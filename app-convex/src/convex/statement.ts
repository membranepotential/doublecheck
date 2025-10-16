import { v } from 'convex/values';

import { internal } from './_generated/api';
import type { Doc, Id } from './_generated/dataModel';
import { type ActionCtx, internalMutation, internalQuery } from './_generated/server';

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

interface CreateStatementPayload {
	user: string;
	session: Id<'sessions'>;
	topic: string;
	claim: string;
}

export async function createStatement(ctx: ActionCtx, statement: CreateStatementPayload) {
	const { user, session, claim } = statement;

	const duplicates = await ctx.runAction(internal.statement.duplicates.find, {
		user,
		session,
		claim
	});
	if (duplicates.length > 0) {
		console.log(`Discarding duplicate statement: '${statement.claim}'`);
		return null;
	}

	// Save statement
	const statementId = await ctx.runMutation(internal.statement.insert, statement);

	// Run fact check
	await ctx.scheduler.runAfter(0, internal.statement.check.run, {
		session,
		statement: statementId,
		claim
	});

	return statementId;
}
