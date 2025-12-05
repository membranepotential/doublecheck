/// <reference types="vite/client" />

import { convexTest } from 'convex-test';
import { test as baseTest } from 'vitest';
import { register as registerAggregate } from '@convex-dev/aggregate/test';
import { register as registerRateLimiter } from '@convex-dev/rate-limiter/test';
import { register as registerRetrier } from '@convex-dev/action-retrier/test';

import { api, internal } from '../_generated/api';
import type { Id } from '../_generated/dataModel';
import { createAuth } from '../auth';
import authSchema from '../betterAuth/schema';
import schema from '../schema';
import { transcriptionRuntimeByUser } from '../credit';
import schemaSynchronous from '../synchronous/schema';

process.env['SITE_URL'] = 'http://localhost:5173';
process.env['ANTHROPIC_API_KEY'] = 'sk-1234';

export type ConvexTestClient = ReturnType<typeof convexTest>;

interface ConvexTestContext {
  client: ConvexTestClient;
  credit: Id<'credits'>;
  user: { id: string; name: string; email: string };
  identity: { subject: string };
  foreignUser: { id: string; name: string; email: string };
  foreignIdentity: { subject: string };
  session: Id<'sessions'>;
  statements: Id<'statements'>[];
  transcription: Id<'transcriptions'>;
}

export const test = baseTest.extend<ConvexTestContext>({
  // eslint-disable-next-line no-empty-pattern
  client: async ({}, use) => {
    const client = convexTest(schema, import.meta.glob('../**/!(*.*.*)*.*s'));

    client.registerComponent(
      'betterAuth',
      authSchema,
      import.meta.glob('../betterAuth/**/!(*.*.*)*.*s'),
    );
    registerRateLimiter(client, 'rateLimiter');
    registerRetrier(client, 'actionRetrier');
    registerAggregate(client, 'aggregateTranscriptionRuntime');
    client.registerComponent(
      'synchronous',
      schemaSynchronous,
      import.meta.glob('../synchronous/**/!(*.*.*)*.*s'),
    );
    registerRetrier(client, 'synchronous/actionRetrier');

    await use(client);
  },
  credit: async ({ client }, use) => {
    const creditId = await client.mutation(internal.credit.generate, {
      credit: 10,
    });
    await use(creditId);
  },
  user: async ({ client }, use) => {
    const user = await client.run(async (ctx) => {
      const auth = createAuth(ctx);
      const { user } = await auth.api.signUpEmail({
        body: { name: 'tom', email: 'tom@example.com', password: 'hunter1!' },
      });
      return user;
    });
    await use(user);
  },
  identity: async ({ user }, use) => {
    await use({ subject: user.id });
  },
  foreignUser: async ({ client }, use) => {
    const user = await client.run(async (ctx) => {
      const auth = createAuth(ctx);
      const { user } = await auth.api.signUpEmail({
        body: { name: 'jane', email: 'jane@apple.com', password: 'hunter1!' },
      });
      return user;
    });
    await use(user);
  },
  foreignIdentity: async ({ foreignUser }, use) => {
    await use({ subject: foreignUser.id });
  },
  session: async ({ client, identity }, use) => {
    const sessionId = await client
      .withIdentity(identity)
      .mutation(api.session.create, {
        sourceType: 'live',
      });

    // Give the session a name
    await client.mutation(internal.session.updateName, {
      sessionId,
      name: 'Test Session',
    });

    await use(sessionId);
  },
  statements: async ({ client, session }, use) => {
    const statementIds = await client.run(async (ctx) => {
      const stmt1 = await ctx.db.insert('statements', {
        session,
        before: 10,
        topic: 'Eiffel Tower',
        claim: 'The Eiffel Tower is located in Paris.',
      });
      const stmt2 = await ctx.db.insert('statements', {
        session,
        before: 20,
        topic: 'Eiffel Tower',
        claim: 'The Eiffel Tower was completed in 1889.',
      });
      return [stmt1, stmt2];
    });
    await use(statementIds);
  },
  transcription: async ({ client, session, user }, use) => {
    const transcriptionId = await client.run(async (ctx) => {
      const id = await ctx.db.insert('transcriptions', {
        session,
        user: user.id,
        gladiaId: 'abc-123',
        url: 'wss://example.com/transcription',
      });
      // Add to aggregate
      const doc = await ctx.db.get(id);
      if (doc) {
        await transcriptionRuntimeByUser.insertIfDoesNotExist(ctx, doc);
      }
      return id;
    });
    await use(transcriptionId);
  },
});
