import { v } from 'convex/values';
import segment from 'sentencex';

import { internal } from './_generated/api';
import { type Doc } from './_generated/dataModel';
import { internalAction, internalMutation, internalQuery, query } from './_generated/server';

import { authComponent } from './auth';
import { createStatement } from './statement';
import { extractStatements } from './statement/extract';
import { getTextAtCursor, incrementCursor } from './utils';

const MAX_CONTEXT_LENGTH = 500;

export const nextSentences = internalMutation({
	args: { sessionId: v.id('sessions') },
	handler: async (ctx, { sessionId }): Promise<{ context: string; query: string } | null> => {
		const session = await ctx.runQuery(internal.session.get, { session: sessionId });
		if (!session) {
			throw new Error('Session not found');
		}

		// Get captions since the stored cursor
		const captions: Doc<'captions'>[] = await ctx.runQuery(internal.caption.list, {
			session: sessionId,
			after: session.cursor?.context.after
		});

		// Aggregate the context and query text from the captions
		let contextCursor = session.cursor?.context ?? { after: captions[0].start, offset: 0 };
		let queryCursor = session.cursor?.query ?? { after: captions[0].start, offset: 0 };

		const context = getTextAtCursor(captions, contextCursor, queryCursor);

		const queryText = getTextAtCursor(captions, queryCursor);
		const language = captions.find((c) => c.start >= queryCursor.after)?.language ?? 'en';
		const sentences = segment(language, queryText);
		const query = sentences.slice(0, sentences.length - 1).join('');

		if (!query) {
			// No full sentence in newest captions
			return null;
		}

		// Update cursor
		contextCursor = incrementCursor(
			captions,
			contextCursor,
			Math.max(query.length - (MAX_CONTEXT_LENGTH - context.length), 0)
		);
		queryCursor = incrementCursor(captions, queryCursor, query.length);
		await ctx.db.patch(sessionId, { cursor: { context: contextCursor, query: queryCursor } });

		return { context, query };
	}
});

export const ingest = internalAction({
	args: { sessionId: v.id('sessions') },
	handler: async (ctx, { sessionId }): Promise<void> => {
		const session = await ctx.runQuery(internal.session.get, { session: sessionId });
		if (!session) {
			throw new Error('Session not found');
		}

		const latest = await ctx.runMutation(internal.caption.nextSentences, { sessionId });
		if (latest) {
			// If latest query available, run extraction
			const statements = await extractStatements(
				ctx,
				session.user,
				sessionId,
				latest.context,
				latest.query
			);

			// Then save the statements
			await Promise.all(
				statements.map((statement) =>
					createStatement(ctx, { user: session.user, session: sessionId, ...statement })
				)
			);
		}
	}
});

export const insert = internalMutation({
	args: {
		caption: v.object({
			session: v.id('sessions'),
			transcription: v.string(),
			utterance: v.string(),
			final: v.boolean(),
			start: v.number(),
			end: v.number(),
			language: v.string(),
			text: v.string()
		}),
		upsert: v.optional(v.boolean())
	},
	handler: async (ctx, { caption, upsert = false }) => {
		if (upsert) {
			const captionResult = await ctx.db
				.query('captions')
				.withIndex('by_utterance', (q) =>
					q.eq('session', caption.session).eq('utterance', caption.utterance)
				)
				.first();

			if (captionResult) {
				await ctx.db.replace(captionResult._id, caption);
				return captionResult._id;
			}
		}

		return await ctx.db.insert('captions', caption);
	}
});

export const list = internalQuery({
	args: {
		session: v.id('sessions'),
		after: v.optional(v.number())
	},
	handler: async (ctx, { session, after }): Promise<Doc<'captions'>[]> => {
		return await ctx.db
			.query('captions')
			.withIndex('by_session', (q) => q.eq('session', session).gte('start', after ?? 0))
			.order('asc')
			.collect();
	}
});

export const recent = query({
	args: {
		session: v.id('sessions'),
		n: v.number()
	},
	handler: async (ctx, { session, n }): Promise<Doc<'captions'>[]> => {
		const user = await authComponent.getAuthUser(ctx);

		const sessionData = await ctx.runQuery(internal.session.get, { session });
		if (!sessionData || sessionData.user !== user._id) {
			throw new Error('Session not found or access denied');
		}

		return await ctx.db
			.query('captions')
			.withIndex('by_session', (q) => q.eq('session', session))
			.order('desc')
			.take(n);
	}
});
