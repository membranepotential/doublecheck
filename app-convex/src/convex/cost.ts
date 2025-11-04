import { v } from 'convex/values';
import type { Doc, Id } from './_generated/dataModel';
import { internalQuery, type QueryCtx } from './_generated/server';

const llmRatesPer1MTokens = {
  ['claude-sonnet-4-5']: {
    input: 3, // per 1M tokens
    cache_5m_write: 3.75,
    cache_1h_write: 6,
    cache: 0.3,
    output: 15,
  },
  ['claude-haiku-3-5']: {
    input: 0.8,
    cache_5m_write: 1,
    cache_1h_write: 1.6,
    cache: 0.08,
    output: 4,
  },
  ['claude-haiku-4-5']: {
    input: 1,
    cache_5m_write: 1.25,
    cache_1h_write: 2,
    cache: 0.1,
    output: 5,
  },
}; // USD

const gladiaRatePerSecond = 0.000193; // Euro
const usdInEur = 0.86;

function calculateLlmCost(model: string, usage: Doc<'usage'>['usage']) {
  const rates = llmRatesPer1MTokens[model as keyof typeof llmRatesPer1MTokens];
  if (!rates) {
    throw new Error(`Unknown model for cost calculation: ${model}`);
  }

  const inputCost = ((usage.input_tokens ?? 0) / 1_000_000) * rates.input;
  const outputCost = ((usage.output_tokens ?? 0) / 1_000_000) * rates.output;
  const cacheCreation5mCost =
    ((usage.cache_creation?.ephemeral_5m_input_tokens ?? 0) / 1_000_000) *
    rates.cache_5m_write;
  const cacheCreation1hCost =
    ((usage.cache_creation?.ephemeral_1h_input_tokens ?? 0) / 1_000_000) *
    rates.cache_1h_write;
  const cacheReadCost =
    ((usage.cache_read_input_tokens ?? 0) / 1_000_000) * rates.cache;

  return (
    inputCost +
    outputCost +
    cacheCreation5mCost +
    cacheCreation1hCost +
    cacheReadCost
  );
}

export async function totalGladiaBillingTime(
  ctx: QueryCtx,
  sessionId: Id<'sessions'>,
): Promise<number> {
  const gladiaUsage = await ctx.db
    .query('transcriptions')
    .withIndex('by_session', (q) => q.eq('session', sessionId))
    .collect();
  return gladiaUsage.reduce(
    (sum, record) => sum + (record.billingTime ?? 0),
    0,
  );
}

export const forSession = internalQuery({
  args: { sessionId: v.id('sessions') },
  handler: async (ctx: QueryCtx, { sessionId }) => {
    const llmUsage = await ctx.db
      .query('usage')
      .withIndex('by_session', (q) => q.eq('session', sessionId))
      .collect();

    const totalLlmCostUsd = llmUsage.reduce((sum, record) => {
      const cost = calculateLlmCost(record.model, record.usage);
      return sum + cost;
    }, 0);
    const totalLlmCostEur = totalLlmCostUsd * usdInEur;

    const totalGladiaSeconds = await totalGladiaBillingTime(ctx, sessionId);
    const gladiaCost = totalGladiaSeconds * gladiaRatePerSecond;

    const totalCostEur = totalLlmCostEur + gladiaCost;
    const costPerMinuteEur = totalCostEur / (totalGladiaSeconds / 60);

    return {
      llmCostUsd: totalLlmCostUsd,
      llmCostEur: totalLlmCostUsd * usdInEur,
      gladiaCostEur: gladiaCost,
      usdInEur,
      totalCostEur,
      costPerMinuteEur,
    };
  },
});
