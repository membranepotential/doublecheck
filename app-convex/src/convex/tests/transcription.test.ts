import { describe, expect, beforeEach, afterEach, vi } from 'vitest';
import { test } from './convex.setup';

import { api, internal } from '../_generated/api';
import * as gladiaLive from '../gladia/live';

describe('transcription', () => {
	beforeEach(() => {
		vi.mock('../gladia/live');
		vi.mocked(gladiaLive.initiate).mockResolvedValue({
			id: 'abc-123',
			url: 'wss://example.com/transcription',
			created_at: new Date().toISOString()
		});
	});

	afterEach(() => {
		vi.restoreAllMocks();
	});

	test('create', async ({ client, session, identity }) => {
		const created = await client
			.withIdentity(identity)
			.mutation(api.transcription.create, { sessionId: session });

		expect(created).toEqual({ id: 'abc-123', url: 'wss://example.com/transcription' });

		// Check storage
		await client.run(async (ctx) => {
			const all = await ctx.db.query('transcriptions').collect();
			expect(all).toMatchObject([
				{ session, id: 'abc-123', url: 'wss://example.com/transcription' }
			]);
		});
	});

	test('callback - live.transcript', async ({ client, session, identity }) => {
		vi.useFakeTimers();

		// Create transcription first
		await client.withIdentity(identity).mutation(api.transcription.create, { sessionId: session });

		// Simulate Gladia callback
		const callbackUrl = `/transcription?session=${session}`;
		const callbackPayload = {
			event: 'live.transcript',
			payload: {
				session_id: 'abc-123',
				data: {
					id: 'utterance-1',
					is_final: true,
					utterance: {
						start: 0.5,
						end: 2.3,
						language: 'en',
						text: '  Hello world  '
					}
				}
			}
		};

		const response = await client.fetch(callbackUrl, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify(callbackPayload)
		});

		expect(response.status).toBe(200);
		expect(await response.text()).toBe('OK');

		// Check if caption was stored
		const captions = await client.query(internal.caption.list, { session });
		expect(captions).toHaveLength(1);
		expect(captions[0]).toMatchObject({
			session,
			transcription: 'abc-123',
			utterance: 'utterance-1',
			final: true,
			start: 0.5,
			end: 2.3,
			language: 'en',
			text: 'Hello world' // Should be trimmed
		});
	});

	test('callback - live.end_session', async ({ client, session, identity }) => {
		// Create transcription first
		await client.withIdentity(identity).mutation(api.transcription.create, { sessionId: session });

		// Mock the gladia.get response
		vi.mocked(gladiaLive.get).mockResolvedValue({
			completed_at: '2024-01-01T00:00:00Z',
			result: {
				metadata: {
					billing_time: 123.45
				}
			}
		});

		// Simulate Gladia end session callback
		const callbackUrl = `/transcription?session=${session}`;
		const callbackPayload = {
			event: 'live.end_session',
			payload: {
				session_id: 'abc-123'
			}
		};

		const response = await client.fetch(callbackUrl, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify(callbackPayload)
		});

		expect(response.status).toBe(200);

		// Check if transcription metadata was updated
		await client.run(async (ctx) => {
			const all = await ctx.db.query('transcriptions').collect();
			expect(all).toMatchObject([
				{
					session,
					id: 'abc-123',
					url: 'wss://example.com/transcription',
					completedAt: new Date('2024-01-01T00:00:00Z').getTime(),
					billingTime: 123.45
				}
			]);
		});
	});
});
