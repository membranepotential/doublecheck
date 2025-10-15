import { describe, expect } from 'vitest';
import { test } from './convex.setup';

import { api, internal } from '../_generated/api';

describe('sessions', () => {
	test('insert', async ({ client, user }) => {
		const sessionId = await client.mutation(internal.session.insert, { user: user.id });

		const session = await client
			.withIdentity({ subject: user.id })
			.query(api.session.get, { session: sessionId });

		expect(session).toMatchObject({ _id: sessionId, user: user.id });
	});
});
