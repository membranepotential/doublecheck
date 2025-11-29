import { describe, expect } from 'vitest';
import { test } from './convex.setup';

import { api, internal } from '../_generated/api';

describe('sessions', () => {
  test('create', async ({ client, user, identity }) => {
    const sessionId = await client
      .withIdentity(identity)
      .mutation(api.session.create, { sourceType: 'live' });

    const session = await client
      .withIdentity(identity)
      .query(internal.session.get, { session: sessionId });

    expect(session).toMatchObject({ _id: sessionId, user: user.id });
  });

  test('view paused', async ({ client, session, identity }) => {
    const sessionView = await client
      .withIdentity(identity)
      .query(api.session.view, { sessionId: session });

    expect(sessionView).toMatchObject({
      _id: session,
      name: 'Test Session',
      sourceType: 'live',
      state: 'paused',
      duration: { elapsed: 0 },
      statements: [],
    });
    expect(sessionView).not.toHaveProperty('websocket');
    expect(sessionView.duration).not.toHaveProperty('runningSince');
  });

  test('view running', async ({
    client,
    session,
    transcription: transcriptionId,
    identity,
  }) => {
    const transcription = await client.query(internal.transcribe.utils.get, {
      transcriptionId,
    });

    const sessionView = await client
      .withIdentity(identity)
      .query(api.session.view, { sessionId: session });

    expect(sessionView).toMatchObject({
      _id: session,
      name: 'Test Session',
      sourceType: 'live',
      state: 'running',
      websocket: transcription?.url,
      duration: { elapsed: 0 },
      statements: [],
    });
    expect(sessionView.duration).toHaveProperty('runningSince');
  });

  test('view with statement', async ({
    client,
    session,
    statement: statementId,
    identity,
  }) => {
    const statement = await client.query(api.statement.get, {
      statement: statementId,
    });

    const sessionView = await client
      .withIdentity(identity)
      .query(api.session.view, { sessionId: session });

    expect(sessionView).toMatchObject({
      _id: session,
      name: 'Test Session',
      sourceType: 'live',
      state: 'paused',
      duration: { elapsed: 0 },
      statements: [statement],
    });
  });

  test('list', async ({ client, session, statement, identity }) => {
    const sessionCollection = await client
      .withIdentity(identity)
      .query(api.session.list, {
        paginationOpts: { numItems: 10, cursor: null },
      });

    expect(sessionCollection).toMatchObject({
      continueCursor: '_end_cursor',
      isDone: true,
      page: [{ _id: session, statements: [{ _id: statement }] }],
    });
  });
});
