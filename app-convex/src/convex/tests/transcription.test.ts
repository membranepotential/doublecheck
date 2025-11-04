import { describe, expect, beforeEach, afterEach, vi } from 'vitest';
import { test, type ConvexTestClient } from './convex.setup';

import { api, internal } from '../_generated/api';
import type { Id } from '../_generated/dataModel';
import gladia from '../../gladia';

async function expectTranscriptionToMatch(
  client: ConvexTestClient,
  transcriptionId: Id<'transcriptions'>,
  expected: any,
) {
  await client.run(async (ctx) => {
    const transcription = await ctx.db.get(transcriptionId);
    expect(transcription).toMatchObject(expected);
  });
}

describe('transcription', () => {
  beforeEach(() => {
    vi.mock('../../gladia');
    vi.mocked(gladia.live.initiate).mockResolvedValue({
      id: 'abc-123',
      url: 'wss://example.com/transcription',
      created_at: new Date(),
    });

    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  test('create', async ({ client, session, identity }) => {
    const _id = await client
      .withIdentity(identity)
      .mutation(api.transcription.create, { sessionId: session });

    expect(_id).toBeDefined();
    await expectTranscriptionToMatch(client, _id!, { _id, session });

    // Run scheduled action with gladia initialization
    vi.runAllTimers();
    await client.finishInProgressScheduledFunctions();

    await expectTranscriptionToMatch(client, _id, {
      session,
      gladiaId: 'abc-123',
      url: 'wss://example.com/transcription',
    });
  });

  test('callback - live.transcript', async ({
    client,
    session,
    transcription,
  }) => {
    // Simulate Gladia callback
    const callbackUrl = `/transcription?session=${session}&transcription=${transcription}`;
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
            text: '  Hello world  ',
          },
        },
      },
    };

    const response = await client.fetch(callbackUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(callbackPayload),
    });

    expect(response.status).toBe(200);
    expect(await response.text()).toBe('OK');

    // Check if caption was stored
    const captions = await client.query(internal.caption.list, { session });
    expect(captions).toHaveLength(1);
    expect(captions[0]).toMatchObject({
      session,
      transcription,
      utterance: 'utterance-1',
      final: true,
      start: 0.5,
      end: 2.3,
      language: 'en',
      text: 'Hello world', // Should be trimmed
    });
  });

  test('callback - live.end_session', async ({
    client,
    session,
    transcription,
  }) => {
    // Mock the gladia.get response
    vi.mocked(gladia.live.get).mockResolvedValue({
      id: 'abc-123',
      request_id: 'G-test-123',
      version: 2,
      status: 'done',
      created_at: new Date('2024-01-01T00:00:00Z'),
      completed_at: new Date('2024-01-01T00:00:00Z'),
      kind: 'live',
      result: {
        metadata: {
          audio_duration: 123,
          number_of_distinct_channels: 1,
          billing_time: 123,
          transcription_time: 10,
        },
      },
    });

    // Simulate Gladia end session callback
    const callbackUrl = `/transcription?session=${session}&transcription=${transcription}`;
    const callbackPayload = {
      event: 'live.end_session',
      payload: {
        session_id: 'abc-123',
      },
    };

    const response = await client.fetch(callbackUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(callbackPayload),
    });

    expect(response.status).toBe(200);

    // Check if transcription metadata was updated
    await client.run(async (ctx) => {
      const all = await ctx.db.query('transcriptions').collect();
      expect(all).toMatchObject([
        {
          session,
          gladiaId: 'abc-123',
          url: 'wss://example.com/transcription',
          completedAt: new Date('2024-01-01T00:00:00Z').getTime(),
          billingTime: 123,
        },
      ]);
    });
  });
});
