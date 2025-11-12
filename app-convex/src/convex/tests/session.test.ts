import { describe, expect } from 'vitest';
import { test } from './convex.setup';

import { internal } from '../_generated/api';

describe('sessions', () => {
  test('insert', async ({ client, user, identity }) => {
    const sessionId = await client.mutation(internal.session.insert, {
      user: user.id,
      sourceType: 'live',
    });

    const session = await client
      .withIdentity(identity)
      .query(internal.session.get, { session: sessionId });
    expect(session).toMatchObject({ _id: sessionId, user: user.id });
  });
});
