import { describe, expect } from 'vitest';

import { internal } from '../../_generated/api';
import type { Doc, Id } from '../../_generated/dataModel';
import type { MutationCtx } from '../../_generated/server';
import { test, type ConvexTestClient } from '../convex.setup';

async function getUsageRecords(
  client: ConvexTestClient,
  session: Id<'sessions'>,
): Promise<Doc<'usage'>[]> {
  return await client.run(async (ctx: MutationCtx) => {
    return await ctx.db
      .query('usage')
      .withIndex('by_session', (q) => q.eq('session', session))
      .collect();
  });
}

describe('usage tracking', () => {
  test('records basic usage data', async ({ client, session }) => {
    // Record usage directly using the mutation
    await client.mutation(internal.agents.generate.record, {
      session,
      label: 'testAgent',
      model: 'claude-sonnet-4-5',
      usage: {
        input_tokens: 100,
        output_tokens: 50,
        cache_creation_input_tokens: 0,
        cache_read_input_tokens: 0,
      },
    });

    // Verify usage was recorded
    const usageRecords = await getUsageRecords(client, session);

    expect(usageRecords.length).toBe(1);
    expect(usageRecords[0]).toMatchObject({
      session,
      label: 'testAgent',
      model: 'claude-sonnet-4-5',
      usage: {
        input_tokens: 100,
        output_tokens: 50,
        cache_creation_input_tokens: 0,
        cache_read_input_tokens: 0,
      },
    });
  });

  test('records cache creation data', async ({ client, session }) => {
    await client.mutation(internal.agents.generate.record, {
      session,
      label: 'cacheTest',
      model: 'claude-haiku-4-5',
      usage: {
        input_tokens: 500,
        output_tokens: 200,
        cache_creation_input_tokens: 300,
        cache_read_input_tokens: 0,
        cache_creation: {
          ephemeral_1h_input_tokens: 200,
          ephemeral_5m_input_tokens: 100,
        },
      },
    });

    const usageRecords = await getUsageRecords(client, session);

    expect(usageRecords.length).toBe(1);
    expect(usageRecords[0]).toMatchObject({
      session,
      label: 'cacheTest',
      model: 'claude-haiku-4-5',
      usage: {
        input_tokens: 500,
        output_tokens: 200,
        cache_creation_input_tokens: 300,
        cache_read_input_tokens: 0,
        cache_creation: {
          ephemeral_1h_input_tokens: 200,
          ephemeral_5m_input_tokens: 100,
        },
      },
    });
  });

  test('records cache read data', async ({ client, session }) => {
    await client.mutation(internal.agents.generate.record, {
      session,
      label: 'cacheRead',
      model: 'claude-sonnet-4-5',
      usage: {
        input_tokens: 100,
        output_tokens: 50,
        cache_creation_input_tokens: 0,
        cache_read_input_tokens: 400,
      },
    });

    const usageRecords = await getUsageRecords(client, session);

    expect(usageRecords.length).toBe(1);
    expect(usageRecords[0].usage.cache_read_input_tokens).toBe(400);
  });

  test('records server tool use (web search)', async ({ client, session }) => {
    await client.mutation(internal.agents.generate.record, {
      session,
      label: 'webSearch',
      model: 'claude-sonnet-4-5',
      usage: {
        input_tokens: 200,
        output_tokens: 100,
        cache_creation_input_tokens: 0,
        cache_read_input_tokens: 0,
        server_tool_use: {
          web_search_requests: 5,
        },
      },
    });
    const usageRecords = await getUsageRecords(client, session);

    expect(usageRecords.length).toBe(1);
    expect(usageRecords[0].usage.server_tool_use).toMatchObject({
      web_search_requests: 5,
    });
  });

  test('tracks multiple usage records for a session', async ({
    client,
    session,
  }) => {
    // Record multiple usage events
    const agents = [
      { label: 'agent1', model: 'claude-haiku-4-5', tokens: 100 },
      { label: 'agent2', model: 'claude-sonnet-4-5', tokens: 200 },
      { label: 'agent3', model: 'claude-haiku-4-5', tokens: 150 },
    ];

    for (const agent of agents) {
      await client.mutation(internal.agents.generate.record, {
        session,
        label: agent.label,
        model: agent.model,
        usage: {
          input_tokens: agent.tokens,
          output_tokens: agent.tokens / 2,
          cache_creation_input_tokens: 0,
          cache_read_input_tokens: 0,
        },
      });
    }

    // Verify all records were created
    const usageRecords = await getUsageRecords(client, session);

    expect(usageRecords.length).toBe(3);

    // Verify each record
    const labels = usageRecords.map((r) => r.label);
    expect(labels).toContain('agent1');
    expect(labels).toContain('agent2');
    expect(labels).toContain('agent3');
  });

  test('calculates total tokens for session', async ({ client, session }) => {
    // Record multiple usage events
    const usageData = [
      { input: 100, output: 50 },
      { input: 200, output: 100 },
      { input: 150, output: 75 },
    ];

    for (const data of usageData) {
      await client.mutation(internal.agents.generate.record, {
        session,
        label: 'tokenTest',
        model: 'claude-haiku-4-5',
        usage: {
          input_tokens: data.input,
          output_tokens: data.output,
          cache_creation_input_tokens: 0,
          cache_read_input_tokens: 0,
        },
      });
    }

    // Calculate total tokens
    const usageRecords = await getUsageRecords(client, session);

    const totalInput = usageRecords.reduce(
      (sum, r) => sum + r.usage.input_tokens,
      0,
    );
    const totalOutput = usageRecords.reduce(
      (sum, r) => sum + r.usage.output_tokens,
      0,
    );

    expect(totalInput).toBe(450); // 100 + 200 + 150
    expect(totalOutput).toBe(225); // 50 + 100 + 75
  });

  test('supports optional fields in usage record', async ({
    client,
    session,
  }) => {
    // Test with minimal fields
    await client.mutation(internal.agents.generate.record, {
      session,
      model: 'claude-sonnet-4-5',
      usage: {
        input_tokens: 100,
        output_tokens: 50,
        cache_creation_input_tokens: 0,
        cache_read_input_tokens: 0,
      },
    });

    const usageRecords = await getUsageRecords(client, session);

    expect(usageRecords.length).toBe(1);
    expect(usageRecords[0].model).toBe('claude-sonnet-4-5');
  });
});
