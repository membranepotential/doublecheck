import { v } from 'convex/values';
import { api, internal } from './_generated/api';
import { Id, Doc } from './_generated/dataModel';
import { action, internalMutation, internalQuery, query } from './_generated/server';

import { vWorkflowId } from '@convex-dev/workflow';
import { workflow } from './pipeline';
import { configSchema } from './config';
import { authComponent } from './auth';

export const create = action({
	args: { config: configSchema },
	handler: async (ctx, { config }): Promise<Id<'sessions'>> => {
		const user = await authComponent.safeGetAuthUser(ctx);
		if (!user) {
			throw new Error('Unauthenticated');
		}

		const transcription = await ctx.runAction(internal.caption.startTranscription, {
			apiKey: config.gladiaApiKey,
			config: config.transcription
		});
		const session = await ctx.runMutation(internal.session.saveSession, {
			user: user._id,
			transcription
		});

		const worker = await workflow.start(ctx, internal.pipeline.sessionWorker, {
			user: user._id,
			session,
			config
		});
		await ctx.runMutation(internal.session.updateWorker, { session, worker });

		const duration = 60 * 60 * 1000; // 1 hour in milliseconds
		await ctx.scheduler.runAfter(duration, api.session.stop, { session });

		return session;
	}
});

export const saveSession = internalMutation({
	args: {
		user: v.string(),
		transcription: v.object({ id: v.string(), websocket: v.string() })
	},
	handler: async (ctx, { user, transcription }) => {
		const session = await ctx.db.insert('sessions', {
			user,
			state: 'running',
			transcription
		});
		return session;
	}
});

export const update = internalMutation({
	args: {
		id: v.id('sessions'),
		user: v.optional(v.string()),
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
	handler: async (ctx, args) => {
		console.log(`Stopping session ${args.session}`);

		const session = await ctx.runQuery(internal.session.viewInternal, { session: args.session });
		if (!session) {
			throw new Error('Session not found or access denied');
		}
		if (session.state !== 'running') {
			console.warn('Attempt to stop non-running session.');
			return;
		}

		if (session.worker) {
			await workflow.cleanup(ctx, session.worker);
		}

		await ctx.runMutation(internal.session.update, {
			id: args.session,
			state: 'stopped',
			transcription: { ...session.transcription, websocket: '' },
			worker: undefined
		});

		// Delete empty sessions
		if (!session.statements.length) {
			await ctx.runMutation(internal.session.delete_, { id: args.session });
		}
	}
});

export const delete_ = internalMutation({
	args: { id: v.id('sessions') },
	handler: async (ctx, { id }) => {
		const session = await ctx.db.get(id);
		if (!session) {
			throw new Error('Session not found ');
		}

		// Delete related statements
		const statements = await ctx.db
			.query('statements')
			.withIndex('by_session', (q) => q.eq('user', session.user).eq('session', id))
			.collect();

		await Promise.all(
			statements.map(async (statement) => {
				await ctx.db.delete(statement._id);
			})
		);

		// Delete related captions
		const captions = await ctx.db
			.query('captions')
			.withIndex('by_session', (q) => q.eq('user', session.user).eq('session', id))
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
		const user = await authComponent.getAuthUser(ctx);
		const session = await ctx.db.get(args.session);
		if (!session || session.user !== user._id) {
			throw new Error('Session not found or access denied');
		}
		return session;
	}
});

export const view = query({
	args: { session: v.id('sessions') },
	handler: async (ctx, args): Promise<Doc<'sessions'> & { statements: Doc<'statements'>[] }> => {
		const user = await authComponent.getAuthUser(ctx);
		const session = await ctx.runQuery(internal.session.viewInternal, { session: args.session });

		if (!session || session.user !== user._id) {
			throw new Error('Session not found or access denied');
		}
		return session;
	}
});

export const viewInternal = internalQuery({
	args: { session: v.id('sessions') },
	handler: async (ctx, args): Promise<Doc<'sessions'> & { statements: Doc<'statements'>[] }> => {
		const session = await ctx.db.get(args.session);

		if (!session) {
			throw new Error('Session not found');
		}

		const statements = await ctx.db
			.query('statements')
			.withIndex('by_session', (q) => q.eq('user', session.user).eq('session', args.session))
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

export const getByUser = query({
	args: {},
	handler: async (ctx, {}) => {
		const user = await authComponent.getAuthUser(ctx);
		return await ctx.db
			.query('sessions')
			.withIndex('by_user', (q) => q.eq('user', user._id))
			.order('desc')
			.collect();
	}
});

export const getWithTopics = query({
	args: { limit: v.optional(v.number()), offset: v.optional(v.number()) },
	handler: async (ctx, { limit = 10, offset = 0 }) => {
		const user = await authComponent.getAuthUser(ctx);
		const sessions = await ctx.db
			.query('sessions')
			.withIndex('by_user', (q) => q.eq('user', user._id))
			.order('desc')
			.collect();

		const paginatedSessions = sessions.slice(offset, offset + limit);

		// Get topics for each session
		const sessionsWithTopics = await Promise.all(
			paginatedSessions.map(async (session) => {
				const statements = await ctx.db
					.query('statements')
					.withIndex('by_session', (q) => q.eq('user', user._id).eq('session', session._id))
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
