import { v } from 'convex/values';
import { Doc } from './_generated/dataModel';
import { internalAction, internalQuery, mutation, query } from './_generated/server';

import { captionSchema } from './schema';
import { transcriptionConfigSchema } from './config';

export const add = mutation({
	args: captionSchema,
	handler: async (ctx, caption) => {
		await ctx.db.insert('captions', caption);
	}
});

export const upsert = mutation({
	args: captionSchema,
	handler: async (ctx, caption) => {
		const captionResult = await ctx.db
			.query('captions')
			.withIndex('by_utterance', (q) => q.eq('session', caption.session).eq('id', caption.id))
			.first();

		if (!captionResult) {
			await ctx.db.insert('captions', caption);
		} else {
			await ctx.db.replace(captionResult._id, caption);
		}
	}
});

export const list = internalQuery({
	args: {
		session: v.id('sessions'),
		after: v.number()
	},
	handler: async (ctx, { session, after }): Promise<Array<Doc<'captions'>>> => {
		return await ctx.db
			.query('captions')
			.withIndex('by_session', (q) => q.eq('session', session).gte('start', after))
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
		return await ctx.db
			.query('captions')
			.withIndex('by_session', (q) => q.eq('session', session))
			.order('desc')
			.take(n);
	}
});

export const startTranscription = internalAction({
	args: {
		apiKey: v.string(),
		config: transcriptionConfigSchema
	},
	handler: async (ctx, { apiKey, config }) => {
		const headers: HeadersInit = new Headers({
			'Content-Type': 'application/json',
			'X-Gladia-Key': apiKey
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

export const stopTranscription = internalAction({
	args: { transcription: v.string() },
	handler: async (ctx, { transcription }) => {
		const headers: HeadersInit = new Headers({
			'Content-Type': 'application/json',
			'X-Gladia-Key': process.env.GLADIO_API_KEY || ''
		});
		const response = await fetch(`https://api.gladia.io/v2/live/${transcription}`, {
			method: 'DELETE',
			headers
		});
		if (!response.ok) {
			throw new Error(
				`Failed to stop gladia session: ${response.status}: ${(await response.text()) || response.statusText}`
			);
		}
	}
});
