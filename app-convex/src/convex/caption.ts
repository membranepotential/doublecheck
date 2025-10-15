import { v } from 'convex/values';
import { api } from './_generated/api';
import { type Doc } from './_generated/dataModel';
import { internalMutation, internalQuery, query } from './_generated/server';

export const upsert = internalMutation({
	args: {
		session: v.id('sessions'),
		transcription: v.string(),
		utterance: v.string(),
		final: v.boolean(),
		start: v.number(),
		end: v.number(),
		language: v.string(),
		text: v.string()
	},
	handler: async (ctx, caption) => {
		const captionResult = await ctx.db
			.query('captions')
			.withIndex('by_utterance', (q) =>
				q.eq('session', caption.session).eq('utterance', caption.utterance)
			)
			.first();

		if (captionResult) {
			await ctx.db.replace(captionResult._id, caption);
		} else {
			await ctx.db.insert('captions', caption);
		}
	}
});

export const list = internalQuery({
	args: {
		session: v.id('sessions'),
		after: v.optional(v.number())
	},
	handler: async (ctx, { session, after }): Promise<Array<Doc<'captions'>>> => {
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
	handler: async (ctx, { session, n }): Promise<Array<Doc<'captions'>>> => {
		try {
			await ctx.runQuery(api.session.get, { session });
		} catch {
			throw new Error('Session not found or access denied');
		}

		return await ctx.db
			.query('captions')
			.withIndex('by_session', (q) => q.eq('session', session))
			.order('desc')
			.take(n);
	}
});
