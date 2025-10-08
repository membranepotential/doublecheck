import { vWorkflowId } from '@convex-dev/workflow';
import { v } from 'convex/values';

import { api, internal } from './_generated/api';
import type { Doc, Id } from './_generated/dataModel';
import {
	action,
	internalAction,
	internalMutation,
	internalQuery,
	query
} from './_generated/server';

import { authComponent } from './auth';
import { configSchema } from './config';
import { workflow } from './pipeline';
import { usageSchema } from './schema';

export const create = action({
	args: { config: configSchema },
	handler: async (ctx, { config }): Promise<Id<'sessions'>> => {
		const user = await authComponent.safeGetAuthUser(ctx);
		if (!user) {
			throw new Error('Unauthenticated');
		}

		const credit = await ctx.runQuery(internal.credit.internalBalance, { user: user._id });
		if (credit < 1) {
			throw new Error('Insufficient credit to start a session. Please add more credit.');
		}

		const transcription = await ctx.runAction(internal.caption.startTranscription, {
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
		await ctx.scheduler.runAfter(duration, internal.session.stop, { session });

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
			transcription
		});
		return session;
	}
});

export const update = internalMutation({
	args: {
		session: v.id('sessions'),
		stopped: v.optional(v.number()),
		transcription: v.object({
			id: v.string(),
			websocket: v.string(),
			billingTime: v.optional(v.number())
		}),
		worker: v.optional(vWorkflowId)
	},
	handler: async (ctx, { session, ...updates }) => {
		return await ctx.db.patch(session, updates);
	}
});

export const updateWorker = internalMutation({
	args: { session: v.id('sessions'), worker: vWorkflowId },
	handler: async (ctx, { session, worker }) => {
		return ctx.db.patch(session, { worker });
	}
});

export const stop = internalAction({
	args: { session: v.id('sessions') },
	handler: async (ctx, args): Promise<void> => {
		console.log(`Stopping session ${args.session}`);

		const session = await ctx.runQuery(internal.session.viewInternal, { session: args.session });
		if (!session) {
			throw new Error('Session not found or access denied');
		}
		if (session.stopped) {
			console.warn('Attempt to stop non-running session.');
			return;
		}

		await ctx.runMutation(internal.session.update, {
			session: args.session,
			stopped: Date.now(),
			transcription: { ...session.transcription, websocket: '' },
			worker: undefined
		});

		if (session.worker) {
			await workflow.cleanup(ctx, session.worker);
		}
	}
});

export const setTranscriptionBillingTime = internalMutation({
	args: { session: v.id('sessions'), billingTime: v.number() },
	handler: async (ctx, { session, billingTime }) => {
		const sess = await ctx.db.get(session);
		if (!sess) {
			throw new Error('Session not found');
		}
		return await ctx.db.patch(session, { transcription: { ...sess.transcription, billingTime } });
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
		return sess && !sess.stopped;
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

export const getByTranscription = internalQuery({
	args: { transcription: v.string() },
	handler: async (ctx, { transcription }) => {
		return await ctx.db
			.query('sessions')
			.withIndex('by_transcription', (q) => q.eq('transcription.id', transcription))
			.first();
	}
});

export const getWithTopics = query({
	args: { limit: v.optional(v.number()), offset: v.optional(v.number()) },
	handler: async (ctx, { limit = 10, offset = 0 }) => {
		const user = await authComponent.safeGetAuthUser(ctx);
		if (!user) {
			return { sessions: [], total: 0, hasMore: false };
		}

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
