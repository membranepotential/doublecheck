import { v } from 'convex/values';
import { api, internal } from './_generated/api';
import { Id } from './_generated/dataModel';
import { action, internalMutation, internalQuery, query } from './_generated/server';

import { vWorkflowId } from '@convex-dev/workflow';
import { workflow } from './pipeline';
import { configSchema } from './config';

export const create = action({
	args: { clientId: v.string(), config: configSchema },
	handler: async (ctx, { clientId, config }): Promise<Id<'sessions'>> => {
		const transcription = await ctx.runAction(internal.caption.startTranscription, {
			apiKey: config.gladiaApiKey,
			config: config.transcription
		});
		const session = await ctx.runMutation(internal.session.saveSession, {
			clientId,
			transcription
		});

		const worker = await workflow.start(ctx, internal.pipeline.sessionWorker, { session, config });
		await ctx.runMutation(internal.session.updateWorker, { session, worker });

		const duration = 60 * 60 * 1000; // 1 hour in milliseconds
		await ctx.scheduler.runAfter(duration, api.session.stop, { session });

		return session;
	}
});

export const saveSession = internalMutation({
	args: {
		clientId: v.string(),
		transcription: v.object({ id: v.string(), websocket: v.string() })
	},
	handler: async (ctx, { clientId, transcription }) => {
		const session = await ctx.db.insert('sessions', {
			clientId,
			state: 'running',
			transcription
		});
		return session;
	}
});

export const update = internalMutation({
	args: {
		id: v.id('sessions'),
		clientId: v.optional(v.string()),
		state: v.union(v.literal('running'), v.literal('stopped')),
		transcription: v.object({ id: v.string(), websocket: v.string() }),
		worker: v.optional(vWorkflowId)
	},
	handler: async (ctx, { id, ...updates }) => {
		return await ctx.db.patch(id, updates);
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
		console.log(`Stopping session ${session}`);

		const sess = await ctx.runQuery(api.session.view, { session });
		if (sess.state !== 'running') {
			console.warn('Attempt to stop non-running session.');
			return;
		}

		if (sess.worker) {
			await workflow.cleanup(ctx, sess.worker);
		}

		await ctx.runMutation(internal.session.update, {
			id: session,
			state: 'stopped',
			transcription: { ...sess.transcription, websocket: '' },
			worker: undefined
		});

		// Delete empty sessions
		if (!sess.statements.length) {
			await ctx.runMutation(internal.session.delete_, { id: session });
		}
	}
});

export const delete_ = internalMutation({
	args: { id: v.id('sessions') },
	handler: async (ctx, { id }) => {
		// Delete related statements
		const statements = await ctx.db
			.query('statements')
			.withIndex('by_session', (q) => q.eq('session', id))
			.collect();

		await Promise.all(
			statements.map(async (statement) => {
				await ctx.db.delete(statement._id);
			})
		);

		// Delete related captions
		const captions = await ctx.db
			.query('captions')
			.withIndex('by_session', (q) => q.eq('session', id))
			.collect();

		await Promise.all(
			captions.map(async (caption) => {
				await ctx.db.delete(caption._id);
			})
		);

		// Delete the session itself
		await ctx.db.delete(id);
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
			.order('desc')
			.collect();

		return { ...session, statements };
	}
});

export const isRunning = internalQuery({
	args: { session: v.id('sessions') },
	handler: async (ctx, { session }) => {
		const sess = await ctx.db.get(session);
		return sess && sess.state === 'running';
	}
});

export const getByClient = query({
	args: { clientId: v.string() },
	handler: async (ctx, { clientId }) => {
		return await ctx.db
			.query('sessions')
			.withIndex('by_client', (q) => q.eq('clientId', clientId))
			.order('desc')
			.collect();
	}
});

export const getWithTopics = query({
	args: { clientId: v.string(), limit: v.optional(v.number()), offset: v.optional(v.number()) },
	handler: async (ctx, { clientId, limit = 10, offset = 0 }) => {
		const sessions = await ctx.db
			.query('sessions')
			.withIndex('by_client', (q) => q.eq('clientId', clientId))
			.order('desc')
			.collect();

		const paginatedSessions = sessions.slice(offset, offset + limit);

		// Get topics for each session
		const sessionsWithTopics = await Promise.all(
			paginatedSessions.map(async (session) => {
				const statements = await ctx.db
					.query('statements')
					.withIndex('by_session', (q) => q.eq('session', session._id))
					.collect();

				const topics = [...new Set(statements.map((s) => s.topic))]; // Unique topics only

				return {
					...session,
					topics
				};
			})
		);

		return {
			sessions: sessionsWithTopics,
			total: sessions.length,
			hasMore: offset + limit < sessions.length
		};
	}
});
