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
});
