import { v } from 'convex/values';
import { internal } from './_generated/api';
import { Doc, Id } from './_generated/dataModel';
import { action, internalMutation, internalQuery, mutation, query } from './_generated/server';

import { vWorkflowId } from '@convex-dev/workflow';
import { workflow } from './pipeline';

export const create = action({
	handler: async (ctx): Promise<Id<'sessions'>> => {
		const websocket = await ctx.runAction(internal.caption.startTranscription);
		const session = await ctx.runMutation(internal.session.saveSession, { websocket });

		const worker = await workflow.start(ctx, internal.pipeline.sessionWorker, { session });
		await ctx.runMutation(internal.session.updateWorker, { session, worker });

		return session;
	}
});

export const saveSession = internalMutation({
	args: { websocket: v.string() },
	handler: async (ctx, { websocket }) => {
		const session = await ctx.db.insert('sessions', {
			state: 'running',
			websocket,
			cursor: { after: 0 }
		});
		return session;
	}
});

export const updateCursor = internalMutation({
	args: { session: v.id('sessions'), cursor: v.object({ after: v.number() }) },
	handler: async (ctx, { session, cursor }) => {
		await ctx.db.patch(session, { cursor });
	}
});

export const updateWorker = internalMutation({
	args: { session: v.id('sessions'), worker: vWorkflowId },
	handler: async (ctx, { session, worker }) => {
		return ctx.db.patch(session, { worker });
	}
});

export const stop = mutation({
	args: { session: v.id('sessions') },
	handler: async (ctx, { session }) => {
		const sess = await ctx.db.get(session);
		if (!sess) {
			throw new Error('Session not found');
		}
		if (sess.state !== 'running') {
			throw new Error('Session is not running');
		}
		await ctx.db.patch(session, { state: 'stopped' });
	}
});

// Get session
export const get = query({
	args: { session: v.id('sessions') },
	handler: async (ctx, args) => {
		const session = await ctx.db.get(args.session);

		if (!session) {
			throw new Error('Session not found');
		}

		const statements = await ctx.db
			.query('statements')
			.withIndex('by_session', (q) => q.eq('session', args.session))
			.collect();

		const topics = statements.reduce(
			(acc, stmt) => ({
				...acc,
				[stmt.topic]: [...(acc?.[stmt.topic] ?? []), stmt]
			}),
			{} as Record<string, Doc<'statements'>[]>
		);

		return { ...session, topics };
	}
});

export const getCursor = internalQuery({
	args: { session: v.id('sessions') },
	handler: async (ctx, { session }) => {
		const sess = await ctx.db.get(session);
		if (!sess) {
			throw new Error('Session not found');
		}
		return sess.cursor;
	}
});

export const isRunning = internalQuery({
	args: { session: v.id('sessions') },
	handler: async (ctx, { session }) => {
		const sess = await ctx.db.get(session);
		return sess && sess.state === 'running';
	}
});
