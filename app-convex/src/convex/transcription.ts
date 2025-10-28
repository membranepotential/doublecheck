import { v } from 'convex/values';

import { internal } from './_generated/api';
import type { Doc, Id } from './_generated/dataModel';
import {
	httpAction,
	internalMutation,
	internalQuery,
	mutation,
	type QueryCtx
} from './_generated/server';

import { authComponent } from './auth';
import * as gladiaLive from './gladia/live';

/**
 * Get a transcription for a given session.
 * Return either the latest, or find one by gladiaId if provided.
 */
async function getOneBySession(
	ctx: QueryCtx,
	sessionId: Id<'sessions'>,
	gladiaId?: string
): Promise<Doc<'transcriptions'> | null> {
	const query = ctx.db
		.query('transcriptions')
		.withIndex('by_session', (q) => q.eq('session', sessionId));

	if (gladiaId) {
		return await query.filter((q) => q.eq(q.field('id'), gladiaId)).first();
	} else {
		return await query.order('desc').first();
	}
}

export const create = mutation({
	args: { sessionId: v.id('sessions') },
	handler: async (ctx, { sessionId }): Promise<{ id: string; url: string }> => {
		const user = await authComponent.getAuthUser(ctx);
		if (!user) {
			throw new Error('Unauthorized');
		}

		const session = await ctx.runQuery(internal.session.get, { session: sessionId });
		if (!session || session.user !== user._id) {
			throw new Error('Session not found or access denied');
		}

		const latestTranscription = await getOneBySession(ctx, sessionId);
		if (latestTranscription && !latestTranscription.completedAt) {
			// Have an active transcription session already
			throw new Error('An active transcription session already exists for this session');
		}

		const { id, url } = await gladiaLive.initiate(sessionId);
		await ctx.db.insert('transcriptions', { session: sessionId, id, url });

		return { id, url };
	}
});

export const websocket = internalQuery({
	args: { sessionId: v.id('sessions') },
	handler: async (ctx, { sessionId }): Promise<string | null> => {
		const transcription = await getOneBySession(ctx, sessionId);

		if (!transcription || transcription.completedAt) {
			return null;
		}

		return transcription.url;
	}
});

export const updateMetadata = internalMutation({
	args: {
		sessionId: v.id('sessions'),
		gladiaId: v.string(),
		completedAt: v.number(),
		billingTime: v.number()
	},
	handler: async (ctx, { sessionId, gladiaId, completedAt, billingTime }) => {
		const transcription = await getOneBySession(ctx, sessionId, gladiaId);

		if (!transcription) {
			throw new Error('Transcription record not found');
		}
		await ctx.db.patch(transcription._id, { completedAt, billingTime });
	}
});

export const callback = httpAction(async (ctx, request) => {
	const params = new URL(request.url).searchParams;
	const sessionId = params.get('session') as Id<'sessions'> | null;

	if (!sessionId) {
		return new Response('Missing session', { status: 400 });
	}

	const { event, payload } = await request.json();
	const gladiaId = payload.session_id;

	console.debug(
		`Received Gladia callback: session=${sessionId} transcription=${gladiaId} event=${event}`
		// `\npayload=${JSON.stringify(payload)}`
	);

	try {
		switch (event) {
			case 'live.transcript': {
				const { id, is_final, utterance } = payload.data;
				const caption = {
					session: sessionId,
					transcription: gladiaId,
					utterance: id,
					final: is_final,
					start: utterance.start,
					end: utterance.end,
					language: utterance.language,
					text: utterance.text.trim()
				};
				await ctx.runMutation(internal.caption.insert, { caption, upsert: !is_final });

				if (is_final) {
					console.debug('Caption:', JSON.stringify(caption, null, 2));

					await ctx.runMutation(internal.pipeline.caption, {
						session: sessionId,
						text: caption.text
					});
				}

				break;
			}
			case 'live.end_session': {
				try {
					const transcription = await gladiaLive.get(gladiaId);
					await ctx.runMutation(internal.transcription.updateMetadata, {
						sessionId,
						gladiaId,
						completedAt: new Date(transcription.completed_at).getTime(),
						billingTime: transcription.result?.metadata.billing_time ?? 0
					});
				} catch (error) {
					console.error('Error fetching transcription data:', error);
					return new Response(`Error fetching transcription data: ${error}`, { status: 500 });
				}

				break;
			}
		}
	} catch (error) {
		console.error('Error processing Gladia callback:', error);
	}

	return new Response('OK', { status: 200 });
});
