import { v } from 'convex/values';
import { internal } from './_generated/api';
import { Doc } from './_generated/dataModel';
import { internalAction, internalQuery, mutation } from './_generated/server';

export const add = mutation({
	args: { session: v.id('sessions'), start: v.number(), end: v.number(), text: v.string() },
	handler: async (ctx, caption) => {
		await ctx.db.insert('captions', caption);
	}
});

export const list = internalQuery({
	args: {
		session: v.id('sessions'),
		cursor: v.object({ after: v.number() })
	},
	handler: async (ctx, { session, cursor }): Promise<Array<Doc<'captions'>>> => {
		return await ctx.db
			.query('captions')
			.withIndex('by_session', (q) => q.eq('session', session).gte('start', cursor.after))
			.order('asc')
			.collect();
	}
});

export const startTranscription = internalAction({
	handler: async (ctx) => {
		const headers: HeadersInit = new Headers({
			'Content-Type': 'application/json',
			'X-Gladia-Key': process.env.GLADIO_API_KEY || ''
		});

		const response = await fetch('https://api.gladia.io/v2/live', {
			method: 'POST',
			headers,
			body: JSON.stringify({
				endpointing: 0.05,
				maximum_duration_without_endpointing: 5,
				language_config: {
					languages: ['en'],
					code_switching: false
				},
				pre_processing: {
					audio_enhancer: false,
					speech_threshold: 0.8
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
