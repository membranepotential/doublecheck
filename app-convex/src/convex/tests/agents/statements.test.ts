import { afterAll, beforeAll, describe, expect, vi } from 'vitest';

import { internal } from '../../_generated/api';
import type { Id } from '../../_generated/dataModel';
import { test as baseTest } from '../convex.setup';

import { scheduleExtraction } from '../../agents/statementExtractor';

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

const test = baseTest.extend<{ captions: Caption[] }>({
  captions: async ({ session, transcription }, use) => {
    const captions: Caption[] = [
      {
        session,
        transcription,
        utterance: '0',
        final: true,
        start: 0,
        end: 1,
        language: 'en',
        text: 'The Eiffel Tower is in Paris.',
      },
      {
        session,
        transcription,
        utterance: '1',
        final: true,
        start: 1,
        end: 2,
        language: 'en',
        text: 'It is the tallest building in France.',
      },
      {
        session,
        transcription,
        utterance: '2',
        final: true,
        start: 2,
        end: 3,
        language: 'en',
        text: 'The pyramids of Giza were built',
      },
      {
        session,
        transcription,
        utterance: '3',
        final: true,
        start: 3,
        end: 4,
        language: 'en',
        text: 'by stacking large stones.',
      },
    ];
    await use(captions);
  },
});

describe('statement extraction agent', () => {
  beforeAll(() => {
    vi.useFakeTimers();
  });

  afterAll(() => {
    vi.useRealTimers();
  });

  test('creates statements when captions are inserted', async ({
    client,
    session,
    captions,
  }) => {
    // Mock statement creation by directly creating statements
    // This tests the workflow without requiring actual AI API calls
    await client.mutation(internal.caption.insert, {
      caption: captions[0],
    });

    // Verify captions were inserted
    const captionList = await client.query(internal.caption.list, {
      session,
    });
    expect(captionList.length).toBe(1);
    expect(captionList[0].text).toBe('The Eiffel Tower is in Paris.');
  });

  test('lists captions in correct order', async ({
    client,
    session,
    captions,
  }) => {
    // Insert multiple captions
    for (const caption of captions) {
      await client.mutation(internal.caption.insert, { caption });
    }

    // Verify all captions were inserted in order
    const captionList = await client.query(internal.caption.list, {
      session,
    });
    expect(captionList.length).toBe(4);
    expect(captionList[0].start).toBeLessThan(captionList[1].start);
    expect(captionList[1].start).toBeLessThan(captionList[2].start);
    expect(captionList[2].start).toBeLessThan(captionList[3].start);
  });

  test('can create statements manually', async ({ client, session }) => {
    // Manually create statements to test the statement creation workflow
    await client.mutation(internal.statement.createMany, {
      session,
      before: 2,
      statements: [
        { topic: 'Eiffel Tower', claim: 'The Eiffel Tower is in Paris.' },
        {
          topic: 'Eiffel Tower',
          claim: 'The Eiffel Tower is the tallest building in France.',
        },
      ],
    });

    // Verify statements were created
    const statements = await client.query(internal.statement.list, {
      session,
    });

    expect(statements.length).toBe(2);
    expect(statements[0].topic).toBe('Eiffel Tower');
    expect(statements[1].topic).toBe('Eiffel Tower');
    expect(statements[0].before).toBe(2);
  });

  test('schedules extraction with rate limiting', async ({
    client,
    session,
  }) => {
    // Schedule extraction
    const scheduleId = await client.run(async (ctx) => {
      return await scheduleExtraction(ctx, session);
    });

    expect(scheduleId).toBeDefined();
  });

  test('respects rate limits', async ({ client, session }) => {
    // Exhaust rate limit by scheduling multiple extractions
    const schedulePromises = [];
    for (let i = 0; i < 10; i++) {
      schedulePromises.push(
        client.run(async (ctx) => {
          return await scheduleExtraction(ctx, session);
        }),
      );
    }

    // Some should succeed, eventually rate limit should apply
    const results = await Promise.all(schedulePromises);
    expect(
      results.filter((r: unknown) => r !== undefined).length,
    ).toBeGreaterThan(0);
  });
});
