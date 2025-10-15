import { describe, expect, beforeEach, afterEach, vi } from 'vitest';
import { test } from './convex.setup';

import { internal } from '../_generated/api';
import * as gladiaLive from '../gladia/live';

// Mock the Anthropic SDK at the module level
vi.mock('@anthropic-ai/sdk', () => {
	return {
		Anthropic: vi.fn().mockImplementation(() => ({
			beta: {
				messages: {
					create: vi.fn().mockResolvedValue({
						id: 'msg_123',
						type: 'message',
						role: 'assistant',
						model: 'claude-3-5-sonnet-20241022',
						content: [
							{
								type: 'tool_use',
								id: 'tool_1',
								name: 'NewTopic',
								input: { topic: 'Politics' }
							},
							{
								type: 'tool_use',
								id: 'tool_2',
								name: 'ReturnStatement',
								input: { claim: 'Hello world', topic: 'Politics' }
							}
						],
						stop_reason: 'end_turn',
						stop_sequence: null,
						usage: {
							input_tokens: 100,
							output_tokens: 50,
							cache_creation_input_tokens: 0,
							cache_read_input_tokens: 0
						}
					})
				}
			}
		}))
	};
});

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

	test('create', async ({ client, session }) => {
		const created = await client.action(internal.transcription.create, { session });
		expect(created).toEqual({ id: 'abc-123', url: 'wss://example.com/transcription' });

		const stored = await client.query(internal.transcription.getAllBySession, { session });
		expect(stored).toMatchObject([
			{ session, id: 'abc-123', url: 'wss://example.com/transcription' }
		]);
	});

	test('callback - live.transcript', async ({ client, session }) => {
		vi.useFakeTimers();

		// Create transcription first
		await client.action(internal.transcription.create, { session });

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

		// Check if worker was started
		const sessionData = await client.query(internal.session.get, { session });
		expect(sessionData.worker).toBeDefined();

		const workerStatus = await client.query(internal.transcription.workerStatus, {
			sessionId: session
		});
		expect(workerStatus).toMatch(/pending|inProgress|success/);

		vi.runAllTimers();
		await client.finishInProgressScheduledFunctions();

		const finalWorkerStatus = await client.query(internal.transcription.workerStatus, {
			sessionId: session
		});
		expect(finalWorkerStatus).toBe('success');
	});

	test('callback - live.end_session', async ({ client, session }) => {
		// Create transcription first
		await client.action(internal.transcription.create, { session });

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
		const transcriptions = await client.query(internal.transcription.getAllBySession, { session });
		expect(transcriptions![0]).toMatchObject({
			completedAt: new Date('2024-01-01T00:00:00Z').getTime(),
			billingTime: 123.45
		});

		// Check if session was stopped
		const sessionData = await client.query(internal.session.get, { session });
		expect(sessionData.stopped).toBeDefined();
	});
});
