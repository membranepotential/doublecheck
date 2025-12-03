import { describe, expect } from 'vitest';
import { test } from './convex.setup';

import { api, internal } from '../_generated/api';

describe('credit', () => {
  test('generate', async ({ client }) => {
    const creditId = await client.mutation(internal.credit.generate, {
      credit: 10,
    });

    expect(creditId).not.toBeNull();

    const credit = await client.run((ctx) => ctx.db.get(creditId));
    expect(credit).toMatchObject({ credit: 10n, user: '' });
  });

  test('generate:with user', async ({ client, user }) => {
    const creditId = await client.mutation(internal.credit.generate, {
      credit: 10,
      user: user.id,
    });

    expect(creditId).not.toBeNull();

    const credit = await client.run((ctx) => ctx.db.get(creditId));
    expect(credit).toMatchObject({ credit: 10n, user: user.id });
  });

  test('redeem', async ({ client, identity, credit }) => {
    const { success, credits } = await client
      .withIdentity(identity)
      .mutation(api.credit.redeem, {
        code: credit,
      });

    expect(success).toBe(true);
    expect(credits).toBe(10n);

    const balance = await client
      .withIdentity(identity)
      .query(api.credit.balance);

    expect(balance).toBe(10);
  });

  test('redeem:double use', async ({ client, identity, credit }) => {
    await client.withIdentity(identity).mutation(api.credit.redeem, {
      code: credit,
    });

    // credit already redeemed
    const { success } = await client
      .withIdentity(identity)
      .mutation(api.credit.redeem, {
        code: credit as string,
      });

    expect(success).toBe(false);
  });

  test('redeem:bad code', async ({ client, identity }) => {
    const { success } = await client
      .withIdentity(identity)
      .mutation(api.credit.redeem, {
        code: 'bad-code',
      });

    expect(success).toBe(false);

    const balance = await client
      .withIdentity(identity)
      .query(api.credit.balance);

    expect(balance).toBe(0);
  });

  test('redeem:unauthorized', async ({ client, credit }) => {
    const { success } = await client.mutation(api.credit.redeem, {
      code: credit as string,
    });

    expect(success).toBe(false);
  });

  test('balance:completed transcription', async ({
    client,
    identity,
    transcription: transcriptionId,
    credit,
  }) => {
    // Redeem credit
    await client.withIdentity(identity).mutation(api.credit.redeem, {
      code: credit,
    });

    // End the transcription 2m30s after start
    const transcription = await client.query(internal.transcribe.utils.get, {
      transcriptionId,
    });
    const billingTime = 150; // 2 minutes 30 seconds
    const completedAt = new Date(
      transcription!._creationTime + billingTime * 1000,
    );
    await client.mutation(internal.transcribe.update.complete, {
      transcriptionId,
      completedAt: completedAt.getTime(),
      billingTime,
    });

    // Check balance
    const balance = await client
      .withIdentity(identity)
      .query(api.credit.balance);

    expect(balance).toBeCloseTo(7.5); // 10 credits - 2.5 billingTime
  });
});
