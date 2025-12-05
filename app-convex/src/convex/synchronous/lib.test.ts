import { register as registerRetrier } from '@convex-dev/action-retrier/test';
import { convexTest } from 'convex-test';
import {
  test as baseTest,
  describe,
  expect,
  vi,
  beforeEach,
  afterEach,
} from 'vitest';

import { createFunctionHandle } from 'convex/server';
import { api, internal } from './_generated/api';
import { getThread } from './lib';
import schema from './schema';

// Test setup
interface SynchronousTestContext {
  client: ReturnType<typeof convexTest>;
}

async function scheduleTestAction(
  client: SynchronousTestContext['client'],
  key: string,
) {
  const func = await createFunctionHandle(internal.testFixtures.testAction);
  await client.mutation(api.lib.schedule, { key, func });
}

const test = baseTest.extend<SynchronousTestContext>({
  // eslint-disable-next-line no-empty-pattern
  client: async ({}, use) => {
    const client = convexTest(schema, import.meta.glob('./**/!(*.*.*)*.*s'));
    registerRetrier(client, 'actionRetrier');

    await use(client);
  },
});

describe('synchronous component', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  test('creates thread on first schedule', async ({ client }) => {
    const key = 'test';

    await scheduleTestAction(client, key);

    const thread = await client.run(async (ctx) => {
      return await getThread(ctx, key);
    });

    expect(thread).toBeDefined();
    expect(thread?.key).toBe(key);
    expect(thread?.pid).toBeDefined();
    expect(thread?.next).toBeUndefined();
  });

  test('sets next when scheduled during execution', async ({ client }) => {
    const key = 'test2';

    // Schedule first action
    await scheduleTestAction(client, key);

    // Schedule second action while first is running
    await scheduleTestAction(client, key);

    const thread = await client.run(async (ctx) => {
      return await getThread(ctx, key);
    });

    expect(thread?.next).toMatchObject({
      handle: await createFunctionHandle(internal.testFixtures.testAction),
    });
  });

  test('getThread returns null for non-existent thread', async ({ client }) => {
    const thread = await client.run(async (ctx) => {
      return await getThread(ctx, 'key');
    });

    expect(thread).toBeNull();
  });

  test('thread cleanup after single run', async ({ client }) => {
    vi.useRealTimers();
    const key = 'cleanup1';

    await scheduleTestAction(client, key);

    // Wait for action to complete
    await new Promise((resolve) => setTimeout(resolve, 200));

    const thread = await client.run(async (ctx) => {
      return await getThread(ctx, key);
    });

    // Thread should be cleaned up after completion
    expect(thread).toBeNull();
  });

  test('thread persists after run with next', async ({ client }) => {
    vi.useRealTimers();
    const key = 'persist1';

    // Schedule first action
    await scheduleTestAction(client, key);

    // Schedule second action while first is running
    await scheduleTestAction(client, key);

    // Wait for first action to complete
    await new Promise((resolve) => setTimeout(resolve, 200));

    const thread = await client.run(async (ctx) => {
      return await getThread(ctx, key);
    });

    // Thread should still exist because second run was scheduled
    expect(thread?.pid).toBeDefined();

    // Wait for second action to complete
    await new Promise((resolve) => setTimeout(resolve, 400));

    const finalThread = await client.run(async (ctx) => {
      return await getThread(ctx, key);
    });

    // Thread should be cleaned up after all runs complete
    expect(finalThread).toBeNull();
  });
});
