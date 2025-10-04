import { v } from 'convex/values';
import { type Doc } from './_generated/dataModel';
import { internalAction, internalQuery, mutation, query } from './_generated/server';

import { authComponent } from './auth';
import { transcriptionConfigSchema } from './config';

const captionCreateSchema = {
	session: v.id('sessions'),
	id: v.string(),
	final: v.boolean(),
	start: v.number(),
	end: v.number(),
	text: v.string()
};

export const add = mutation({
	args: captionCreateSchema,
	handler: async (ctx, caption) => {
		const user = await authComponent.getAuthUser(ctx);
		await ctx.db.insert('captions', { user: user._id, ...caption });
	}
});

export const upsert = mutation({
	args: captionCreateSchema,
	handler: async (ctx, caption) => {
		const user = await authComponent.getAuthUser(ctx);
		const captionResult = await ctx.db
			.query('captions')
			.withIndex('by_utterance', (q) =>
				q.eq('user', user._id).eq('session', caption.session).eq('id', caption.id)
			)
			.first();

		if (captionResult) {
			await ctx.db.replace(captionResult._id, { user: user._id, ...caption });
		} else {
			await ctx.db.insert('captions', { user: user._id, ...caption });
		}
	}
});

export const list = internalQuery({
	args: {
		user: v.string(),
		session: v.id('sessions'),
		after: v.number()
	},
	handler: async (ctx, { user, session, after }): Promise<Array<Doc<'captions'>>> => {
		return await ctx.db
			.query('captions')
			.withIndex('by_session', (q) => q.eq('user', user).eq('session', session).gte('start', after))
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
		const user = await authComponent.getAuthUser(ctx);
		return await ctx.db
			.query('captions')
			.withIndex('by_session', (q) => q.eq('user', user._id).eq('session', session))
			.order('desc')
			.take(n);
	}
});

export const startTranscription = internalAction({
	args: {
		config: transcriptionConfigSchema
	},
	handler: async (ctx, { config }) => {
		if (!process.env.GLADIA_API_KEY) {
			throw new Error('GLADIA_API_KEY is not set in environment variables');
		}

		const headers: HeadersInit = new Headers({
			'Content-Type': 'application/json',
			'X-Gladia-Key': process.env.GLADIA_API_KEY
		});

		const response = await fetch('https://api.gladia.io/v2/live', {
			method: 'POST',
			headers,
			body: JSON.stringify({
				endpointing: config.endpointing,
				maximum_duration_without_endpointing: config.maximumDurationWithoutEndpointing,
				pre_processing: {
					audio_enhancer: config.audioEnhancer,
					speech_threshold: config.speechThreshold
				},
				post_processing: {
					chapterization: config.chapterization
				},
				encoding: 'wav/pcm',
				sample_rate: 16000,
				bit_depth: 16,
				channels: 1,
				messages_config: {
					receive_partial_transcripts: false,
					receive_final_transcripts: true,
					receive_realtime_processing_events: true,
					receive_acknowledgments: false
				}
			})
		});

		if (!response.ok) {
			throw new Error(
				`Failed to create gladio session: ${response.status}: ${(await response.text()) || response.statusText}`
			);
		}

		const { id, url } = await response.json();
		return { id, websocket: url };
	}
});
