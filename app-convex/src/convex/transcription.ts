import { v } from 'convex/values';
import { internal } from './_generated/api';
import type { Doc, Id } from './_generated/dataModel';
import {
	httpAction,
	internalAction,
	internalMutation,
	internalQuery,
	query
} from './_generated/server';

import { authComponent } from './auth';
import * as gladiaLive from './gladia/live';

export const create = internalAction({
	args: {
		session: v.id('sessions')
	},
	handler: async (ctx, { session }) => {
		const { id, url } = await gladiaLive.initiate(session);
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
		const user = await authComponent.getAuthUser(ctx);

		const sessionData = await ctx.runQuery(internal.session.get, { session });
		if (!sessionData || sessionData.user !== user._id) {
			throw new Error('Session not found or access denied');
		}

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

export const workerStatus = internalQuery({
	args: { sessionId: v.id('sessions') },
	handler: async (ctx, { sessionId }) => {
		const session = await ctx.db.get(sessionId);
		if (!session) {
			throw new Error('Session not found');
		}

		if (!session.worker) {
			return 'none';
		}

		const task = await ctx.db.system.get(session.worker as Id<'_scheduled_functions'>);
		if (!task) {
			throw new Error('Worker task not found');
		}

		return task.state.kind;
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

	console.debug(
		`Received Gladia callback: session=${sessionId} transcription=${transcriptionId} event=${event}` +
			'\n' +
			`payload=${JSON.stringify(payload)}`
	);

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
				await ctx.runMutation(internal.caption.insert, { caption, upsert: !is_final });

				const ingestionStatus = await ctx.runQuery(internal.transcription.workerStatus, {
					sessionId
				});
				if (!(ingestionStatus == 'pending' || ingestionStatus == 'inProgress')) {
					console.log(
						`Scheduling ingestion for session ${sessionId} (worker status: ${ingestionStatus})`
					);

					const ingestion = await ctx.scheduler.runAfter(0, internal.caption.ingest, {
						sessionId
					});
					await ctx.runMutation(internal.session.updateWorker, {
						session: sessionId,
						worker: ingestion
					});
				}

				break;
			}
			case 'live.end_session': {
				try {
					const transcription = await gladiaLive.get(transcriptionId);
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
