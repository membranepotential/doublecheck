import { afterAll, beforeAll, describe, expect, vi } from 'vitest';
import { test as baseTest } from './convex.setup';

import { api, internal } from '../_generated/api';
import type { Id } from '../_generated/dataModel';

type Caption = {
  session: Id<'sessions'>;
  transcription: Id<'transcriptions'>;
  utterance: string;
  final: boolean;
  start: number;
  end: number;
  language: string;
  text: string;
};

const test = baseTest.extend<{ captionData: Caption[] }>({
  captionData: async ({ session, transcription }, use) => {
    const captionData = [
      {
        session,
        transcription,
        utterance: '0',
        final: true,
        start: 0,
        end: 1,
        language: 'en',
        text: 'hello world',
      },
      {
        session,
        transcription,
        utterance: '1',
        final: true,
        start: 1,
        end: 2,
        language: 'en',
        text: 'how are you',
      },
    ];
    await use(captionData);
  },
});

describe('captions', () => {
  beforeAll(() => {
    vi.useFakeTimers();
  });

  afterAll(() => {
    vi.useRealTimers();
  });

  test('insert', async ({ client, session, captionData }) => {
    const captionId = await client.mutation(internal.caption.insert, {
      caption: captionData[0],
    });
    const captions = await client.query(internal.caption.list, { session });
    expect(captions.length).toBe(1);
    expect(captions[0]).toMatchObject({ _id: captionId, ...captionData[0] });
  });

  test('recent', async ({ client, identity, session, captionData }) => {
    for (const caption of captionData) {
      await client.mutation(internal.caption.insert, { caption });
    }

    const recentCaptions = await client
      .withIdentity(identity)
      .query(api.caption.recent, { session, n: 2 });
    expect(recentCaptions.length).toBe(2);
    expect(recentCaptions[0].text).toBe('how are you');
    expect(recentCaptions[1].text).toBe('hello world');

    const recentOneCaption = await client
      .withIdentity(identity)
      .query(api.caption.recent, { session, n: 1 });
    expect(recentOneCaption.length).toBe(1);
    expect(recentOneCaption[0].text).toBe('how are you');
  });

  test('prohibit access to unauthenticated user', async ({
    client,
    session,
    captionData,
  }) => {
    for (const caption of captionData) {
      await client.mutation(internal.caption.insert, { caption });
    }
    await expect(async () => {
      await client.query(api.caption.recent, { session, n: 1 });
    }).rejects.toThrow('Unauthenticated');
  });

  test('prohibit access to foreign captions', async ({
    client,
    session,
    captionData,
    foreignIdentity,
  }) => {
    for (const caption of captionData) {
      await client.mutation(internal.caption.insert, { caption });
    }
    await expect(async () => {
      await client
        .withIdentity(foreignIdentity)
        .query(api.caption.recent, { session, n: 1 });
    }).rejects.toThrow('Session not found or access denied');
  });
});
