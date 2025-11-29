import { v } from 'convex/values';
import type { Doc, Id } from './_generated/dataModel';
import { internalQuery, type QueryCtx } from './_generated/server';

import {
  calculateBillingTime,
  list as listTranscriptions,
} from './transcribe/utils';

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

const webSearchCostUsd = 10 / 1000; // $10 per 1000 requests

const gladiaRatePerSecond = 0.000193; // Euro
const usdInEur = 0.86;

type ModelName = keyof typeof llmRatesPer1MTokens;

interface LlmCostBreakdown {
  model: ModelName;
  input: number;
  output: number;
  cache5mWrite: number;
  cache1hWrite: number;
  cacheRead: number;
  webSearch: number;
  total: number;
}

async function loadBillingTime(ctx: QueryCtx, sessionId: Id<'sessions'>) {
  const transcriptions = await listTranscriptions(ctx, sessionId);
  const { elapsed, runningSince } = await calculateBillingTime(transcriptions);

  if (runningSince) {
    throw new Error(
      'Cannot calculate cost for session with running transcription',
    );
  }

  return elapsed;
}

function calculateLlmCost(
  model: ModelName,
  usage: Doc<'usage'>['usage'],
): LlmCostBreakdown {
  const rates = llmRatesPer1MTokens[model];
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
  const webSearchCost =
    (usage?.server_tool_use?.web_search_requests ?? 0) * webSearchCostUsd;

  const total =
    inputCost +
    outputCost +
    cacheCreation5mCost +
    cacheCreation1hCost +
    cacheReadCost +
    webSearchCost;

  return {
    model,
    input: inputCost,
    output: outputCost,
    cache5mWrite: cacheCreation5mCost,
    cache1hWrite: cacheCreation1hCost,
    cacheRead: cacheReadCost,
    webSearch: webSearchCost,
    total,
  };
}

function accLmmCost(
  acc: Map<ModelName, LlmCostBreakdown>,
  cost: LlmCostBreakdown,
): Map<ModelName, LlmCostBreakdown> {
  acc.set(cost.model, {
    model: cost.model,
    input: (acc.get(cost.model)?.input ?? 0) + cost.input,
    output: (acc.get(cost.model)?.output ?? 0) + cost.output,
    cache5mWrite: (acc.get(cost.model)?.cache5mWrite ?? 0) + cost.cache5mWrite,
    cache1hWrite: (acc.get(cost.model)?.cache1hWrite ?? 0) + cost.cache1hWrite,
    cacheRead: (acc.get(cost.model)?.cacheRead ?? 0) + cost.cacheRead,
    webSearch: (acc.get(cost.model)?.webSearch ?? 0) + cost.webSearch,
    total: (acc.get(cost.model)?.total ?? 0) + cost.total,
  });
  return acc;
}

function multiplyLlmCost(
  cost: LlmCostBreakdown,
  factor: number,
): LlmCostBreakdown {
  return {
    model: cost.model,
    input: cost.input * factor,
    output: cost.output * factor,
    cache5mWrite: cost.cache5mWrite * factor,
    cache1hWrite: cost.cache1hWrite * factor,
    cacheRead: cost.cacheRead * factor,
    webSearch: cost.webSearch * factor,
    total: cost.total * factor,
  };
}

async function calculateLlmCostsForSession(
  ctx: QueryCtx,
  sessionId: Id<'sessions'>,
) {
  const llmUsage = await ctx.db
    .query('usage')
    .withIndex('by_session', (q) => q.eq('session', sessionId))
    .collect();

  const costUsdMap = llmUsage.reduce(
    (acc: Map<ModelName, LlmCostBreakdown>, record) => {
      const cost = calculateLlmCost(record.model as ModelName, record.usage);
      return accLmmCost(acc, cost);
    },
    new Map<ModelName, LlmCostBreakdown>(),
  );
  const costUsd = Array.from(costUsdMap.values());
  const costEur = costUsd.map((c) => multiplyLlmCost(c, usdInEur));
  const totalCostEur = costUsd.reduce((sum, c) => sum + c.total, 0);

  return { costUsd, costEur, totalCostEur };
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
    const billingTimeSeconds = await loadBillingTime(ctx, sessionId);

    const agentsCosts = await calculateLlmCostsForSession(ctx, sessionId);

    const totalGladiaSeconds = await totalGladiaBillingTime(ctx, sessionId);
    const gladiaCost = totalGladiaSeconds * gladiaRatePerSecond;

    const totalCostEur = agentsCosts.totalCostEur + gladiaCost;
    const costPerMinuteEur = totalCostEur / (billingTimeSeconds / 60);

    return {
      billingTimeSeconds,
      totalCostEur,
      costPerMinuteEur,
      gladia: {
        billingTimeSeconds: totalGladiaSeconds,
        costEur: gladiaCost,
      },
      agents: agentsCosts,
      rates: {
        gladiaEurPerSecond: gladiaRatePerSecond,
        llmUsdPer1MTokens: llmRatesPer1MTokens,
        webSearchUsdPerRequest: webSearchCostUsd,
        usdInEur,
      },
    };
  },
});
