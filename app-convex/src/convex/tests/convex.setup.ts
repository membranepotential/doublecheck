/// <reference types="vite/client" />

import { convexTest } from 'convex-test';
import { test as baseTest } from 'vitest';

import { createAuth } from '../auth';
import authSchema from '../betterAuth/schema';
import schema from '../schema';

process.env['SITE_URL'] = 'http://localhost:5173';

const modules = import.meta.glob('../**/!(*.*.*)*.*s');

interface ConvexTestContext {
	client: ReturnType<typeof convexTest>;
	user: { id: string; name: string; email: string };
}

export const test = baseTest.extend<ConvexTestContext>({
	client: async ({}, use) => {
		const client = convexTest(schema, modules);
		client.registerComponent(
			'betterAuth',
			authSchema,
			import.meta.glob('../betterAuth/**/!(*.*.*)*.*s')
		);
		await use(client);
	},
	user: async ({ client }, use) => {
		const user = await client.run(async (ctx) => {
			const auth = createAuth(ctx);
			(await auth.$context).tables;
			const { user } = await auth.api.signUpEmail({
				body: { name: 'tom', email: 'tom@example.com', password: 'hunter1!' }
			});
			return user;
		});
		await use(user);
	}
});
