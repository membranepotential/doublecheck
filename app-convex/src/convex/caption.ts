import { v } from 'convex/values';
import { api, internal } from './_generated/api';
import { type Doc } from './_generated/dataModel';
import {
	httpAction,
	internalAction,
	internalMutation,
	internalQuery,
	query
} from './_generated/server';

import { transcriptionConfigSchema } from './config';

const captionCreateSchema = {
	session: v.id('sessions'),
	id: v.string(),
	final: v.boolean(),
	start: v.number(),
	end: v.number(),
	text: v.string()
};

export const upsert = internalMutation({
	args: captionCreateSchema,
	handler: async (ctx, caption) => {
		const captionResult = await ctx.db
			.query('captions')
			.withIndex('by_utterance', (q) => q.eq('session', caption.session).eq('id', caption.id))
			.first();

		if (captionResult) {
			await ctx.db.replace(captionResult._id, caption);
		} else {
			await ctx.db.insert('captions', caption);
		}
	}
});

export const gladiaCallback = httpAction(async (ctx, request) => {
	const { event, payload } = await request.json();
	// console.log('Received Gladia callback:', event, payload);

	const findSession = async () => {
		const session = await ctx.runQuery(internal.session.getByTranscription, {
			transcription: payload.session_id
		});

		if (!session) {
			throw new Error(`No session found for transcription ID: ${payload.session_id}`);
		}

		return session._id;
	};

	try {
		switch (event) {
			case 'live.transcript': {
				const session = await findSession();
				const { id, is_final, utterance } = payload.data;
				const caption = {
					session,
					id,
					final: is_final,
					text: utterance.text.trim(),
					start: utterance.start,
					end: utterance.end
				};
				await ctx.runMutation(internal.caption.upsert, caption);
				break;
			}
			case 'live.end_session': {
				const session = await findSession();
				await ctx.runAction(internal.session.stop, { session });
				break;
			}
			case 'live.post_final_transcript': {
				const session = await findSession();
				await ctx.runMutation(internal.session.setTranscriptionBillingTime, {
					session,
					billingTime: payload.data.metadata.billing_time
				});
				break;
			}
		}
	} catch (error) {
		console.error('Error processing Gladia callback:', error);
	}

	return new Response('OK', { status: 200 });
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
					receive_final_transcripts: false,
					receive_realtime_processing_events: false,
					receive_acknowledgments: false
				},
				callback: true,
				callback_config: {
					url: `${process.env.CONVEX_SITE_URL}/transcription`,
					receive_partial_transcripts: false,
					receive_final_transcripts: true,
					receive_realtime_processing_events: false,
					receive_acknowledgments: false,
					receive_lifecycle_events: true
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
