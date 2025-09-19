import { v } from 'convex/values';
import { internal, api } from './_generated/api';
import { Doc, Id } from './_generated/dataModel';
import { action, internalMutation, internalQuery, mutation, query } from './_generated/server';

import { vWorkflowId } from '@convex-dev/workflow';
import { workflow } from './pipeline';

export const create = action({
	handler: async (ctx): Promise<Id<'sessions'>> => {
		const transcription = await ctx.runAction(internal.caption.startTranscription);
		const session = await ctx.runMutation(internal.session.saveSession, { transcription });

		const worker = await workflow.start(ctx, internal.pipeline.sessionWorker, { session });
		await ctx.runMutation(internal.session.updateWorker, { session, worker });

		const duration = 60 * 60 * 1000; // 1 hour in milliseconds
		await ctx.scheduler.runAfter(duration, api.session.stop, { session });

		return session;
	}
});

export const saveSession = internalMutation({
	args: { transcription: v.object({ id: v.string(), websocket: v.string() }) },
	handler: async (ctx, { transcription }) => {
		const session = await ctx.db.insert('sessions', {
			state: 'running',
			transcription,
			cursor: { after: 0 }
		});
		return session;
	}
});

export const update = internalMutation({
	args: {
		id: v.id('sessions'),
		state: v.union(v.literal('running'), v.literal('stopped')),
		transcription: v.object({ id: v.string(), websocket: v.string() }),
		worker: v.optional(vWorkflowId),
		cursor: v.optional(v.object({ after: v.number() }))
	},
	handler: async (ctx, { id, ...updates }) => {
		return await ctx.db.patch(id, updates);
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

export const stop = action({
	args: { session: v.id('sessions') },
	handler: async (ctx, { session }) => {
		const sess = await ctx.runQuery(api.session.get, { session });
		if (sess.state !== 'running') {
			console.warn('Attempt to stop non-running session.');
			return;
		}

		if (sess.worker) {
			await workflow.cancel(ctx, sess.worker);
			await workflow.cleanup(ctx, sess.worker);
		}

		await ctx.runMutation(internal.session.update, {
			id: session,
			state: 'stopped',
			transcription: { ...sess.transcription, websocket: '' },
			worker: undefined
		});
	}
});

export const get = query({
	args: { session: v.id('sessions') },
	handler: async (ctx, args) => {
		const session = await ctx.db.get(args.session);
		if (!session) {
			throw new Error('Session not found');
		}
		return session;
	}
});

export const view = query({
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
