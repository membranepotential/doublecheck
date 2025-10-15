import { v } from 'convex/values';
import { api, internal } from './_generated/api';
import type { Id, Doc } from './_generated/dataModel';
import {
	httpAction,
	internalAction,
	internalMutation,
	internalQuery,
	query
} from './_generated/server';

import { transcriptionConfigSchema, type TranscriptionConfig } from './config';

type GladiaRealTimeInitiateResponse = {
	id: string;
	created_at: string;
	url: string;
};

async function initateGladiaRealTime(session: Id<'sessions'>, config: TranscriptionConfig) {
	if (!process.env.GLADIA_API_KEY) {
		throw new Error('GLADIA_API_KEY is not set in environment variables');
	}

	const headers: HeadersInit = new Headers({
		'Content-Type': 'application/json',
		'X-Gladia-Key': process.env.GLADIA_API_KEY
	});

	const callbackUrl = new URL(`/transcription?session=${session}`, process.env.CONVEX_SITE_URL);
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
				url: callbackUrl.toString(),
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
			`Failed to create gladia session: ${response.status}: ${(await response.text()) || response.statusText}`
		);
	}

	return response.json() as Promise<GladiaRealTimeInitiateResponse>;
}

async function getGladiaRealTime(id: string) {
	if (!process.env.GLADIA_API_KEY) {
		throw new Error('GLADIA_API_KEY is not set in environment variables');
	}

	const headers: HeadersInit = new Headers({
		'Content-Type': 'application/json',
		'X-Gladia-Key': process.env.GLADIA_API_KEY
	});

	const response = await fetch(`https://api.gladia.io/v2/live/${id}`, { headers });

	if (!response.ok) {
		throw new Error(
			`Failed to get gladia session: ${response.status}: ${(await response.text()) || response.statusText}`
		);
	}

	return response.json();
}

export const create = internalAction({
	args: {
		session: v.id('sessions'),
		config: transcriptionConfigSchema
	},
	handler: async (ctx, { session, config }) => {
		const { id, url } = await initateGladiaRealTime(session, config);
		await ctx.runMutation(internal.transcription.insert, { session, id, url });
		return { id, url };
	}
});

export const insert = internalMutation({
	args: {
		session: v.id('sessions'),
		id: v.string(),
		url: v.string()
	},
	handler: async (ctx, transcription): Promise<Id<'transcriptions'>> => {
		return await ctx.db.insert('transcriptions', transcription);
	}
});

export const websocket = query({
	args: { session: v.id('sessions') },
	handler: async (ctx, { session }): Promise<string | null> => {
		const transcriptions = await ctx.runQuery(internal.transcription.getAllBySession, { session });
		if (!transcriptions || transcriptions.length === 0) {
			return null;
		}

		const transcription = transcriptions?.reduce(
			(max, t) => (max._creationTime > t._creationTime ? max : t),
			transcriptions[0]
		);
		if (!transcription.completedAt) {
			return transcription.url;
		}

		return null;
	}
});

export const getAllBySession = internalQuery({
	args: { session: v.id('sessions') },
	handler: async (ctx, { session }): Promise<Doc<'transcriptions'>[] | null> => {
		return await ctx.db
			.query('transcriptions')
			.withIndex('by_session', (q) => q.eq('session', session))
			.collect();
	}
});

export const getOneBySession = internalQuery({
	args: { session: v.id('sessions'), id: v.string() },
	handler: async (ctx, { session, id }): Promise<Doc<'transcriptions'> | null> => {
		return await ctx.db
			.query('transcriptions')
			.withIndex('by_session', (q) => q.eq('session', session).eq('id', id))
			.first();
	}
});

export const updateMetadata = internalMutation({
	args: {
		session: v.id('sessions'),
		transcription: v.string(),
		completedAt: v.number(),
		billingTime: v.number()
	},
	handler: async (ctx, { session, transcription, completedAt, billingTime }) => {
		const storedTranscription = await ctx.runQuery(internal.transcription.getOneBySession, {
			session,
			id: transcription
		});

		if (!storedTranscription) {
			throw new Error('Transcription record not found');
		}
		await ctx.db.patch(storedTranscription._id, { completedAt, billingTime });
	}
});

export const callback = httpAction(async (ctx, request) => {
	const params = new URL(request.url).searchParams;
	const sessionId = params.get('session') as Id<'sessions'> | null;

	if (!sessionId) {
		return new Response('Missing session', { status: 400 });
	}

	const { event, payload } = await request.json();
	const transcriptionId = payload.session_id;

	try {
		switch (event) {
			case 'live.transcript': {
				const { id, is_final, utterance } = payload.data;
				const caption = {
					session: sessionId,
					transcription: transcriptionId,
					utterance: id,
					final: is_final,
					start: utterance.start,
					end: utterance.end,
					language: utterance.language,
					text: utterance.text.trim()
				};
				await ctx.runMutation(internal.caption.upsert, caption);
				break;
			}
			case 'live.end_session': {
				try {
					const transcription = await getGladiaRealTime(transcriptionId);
					await ctx.runMutation(internal.transcription.updateMetadata, {
						session: sessionId,
						transcription: transcriptionId,
						completedAt: new Date(transcription.completed_at).getTime(),
						billingTime: transcription.result.metadata.billing_time
					});
				} catch (error) {
					return new Response(`Error fetching transcription data: ${error}`, { status: 500 });
				}

				// TODO: For now we couple the transcription with the session, and stop the session when the transcription ends
				// Later we will never stop a session
				await ctx.runAction(internal.session.stop, { session: sessionId });

				break;
			}
		}
	} catch (error) {
		console.error('Error processing Gladia callback:', error);
	}

	return new Response('OK', { status: 200 });
});
