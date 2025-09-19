import { v } from 'convex/values';
import { internal } from './_generated/api';
import { mutation, internalAction, internalQuery } from './_generated/server';
import { Doc } from './_generated/dataModel';

export const addCaption = mutation({
	args: { session: v.id('sessions'), start: v.number(), end: v.number(), text: v.string() },
	handler: async (ctx, caption) => {
		await ctx.db.insert('captions', caption);
	}
});

export const getCaptions = internalQuery({
	args: {
		session: v.id('sessions'),
		cursor: v.object({ after: v.number(), pos: v.number() })
	},
	handler: async (ctx, { session, cursor }): Promise<Array<Doc<'captions'>>> => {
		const captions = await ctx.db
			.query('captions')
			.withIndex('by_session', (q) => q.eq('session', session).gte('start', cursor.after))
			.order('asc')
			.collect();

		// If a cursor is provided, trim the first caption if we have already processed part of it
		if (captions.length && cursor) {
			captions[0].text = captions[0].text.slice(cursor.pos);
		}

		return captions;
	}
});

export const collectCaptions = internalAction({
	args: { session: v.id('sessions') },
	handler: async (ctx, { session }): Promise<string> => {
		const cursor = await ctx.runQuery(internal.session.getCursor, { session });
		const captions = await ctx.runQuery(internal.transcribe.getCaptions, { session, cursor });

		// Accumulate sentences
		const text = captions.reduce((acc, caption) => {
			const sentenceEnd = /[.?!]\s*$/;
			if (sentenceEnd.test(acc)) {
				cursor.after = caption.end;
				cursor.pos = 0;
				return caption.text;
			} else {
				cursor.pos += caption.text.length + 1; // +1 for space
				return acc + ' ' + caption.text;
			}
		}, '');

		await ctx.runMutation(internal.session.updateCursor, { session, cursor });

		return text;
	}
});

export const create = internalAction({
	handler: async (ctx) => {
		const headers: HeadersInit = new Headers({
			'Content-Type': 'application/json',
			'X-Gladia-Key': process.env.GLADIO_API_KEY || ''
		});

		const response = await fetch('https://api.gladia.io/v2/live', {
			method: 'POST',
			headers,
			body: JSON.stringify({
				endpointing: 0.01,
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

		const { url } = await response.json();
		return url;
	}
});
