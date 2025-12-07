import { defineSchema, defineTable } from 'convex/server';
import { v } from 'convex/values';

export const usageSchema = {
  session: v.id('sessions'),
  threadId: v.optional(v.string()),
  label: v.optional(v.string()),
  model: v.string(),
  usage: v.object({
    cache_creation: v.optional(
      v.object({
        ephemeral_1h_input_tokens: v.number(),
        ephemeral_5m_input_tokens: v.number(),
      }),
    ),
    cache_creation_input_tokens: v.optional(v.number()),
    cache_read_input_tokens: v.optional(v.number()),
    input_tokens: v.number(),
    output_tokens: v.number(),
    server_tool_use: v.optional(
      v.object({
        web_fetch_requests: v.optional(v.number()),
        web_search_requests: v.optional(v.number()),
      }),
    ),
  }),
};

export const vSourceType = v.union(v.literal('live'), v.literal('recording'));

export const sessionSchema = {
  user: v.string(),
  sourceType: v.optional(vSourceType),
  name: v.optional(v.string()),
  extractor: v.optional(
    v.object({
      current: v.optional(v.id('_scheduled_functions')), // Id of currently active worker process
      nextAt: v.optional(v.number()), // When to run the next extraction
    }),
  ),
};

export const captionSchema = {
  session: v.id('sessions'),
  transcription: v.optional(v.id('transcriptions')),
  utterance: v.optional(v.string()),
  final: v.boolean(),
  start: v.number(),
  end: v.number(),
  language: v.optional(v.string()),
  text: v.string(),
};

export const factCheckSchema = {
  factual: v.union(
    v.literal('confirmed'),
    v.literal('refuted'),
    v.literal('uncertain'),
  ),
  conclusion: v.string(),
  sources: v.array(
    v.object({
      url: v.string(),
      title: v.optional(v.string()),
      summary: v.string(),
      corroboration: v.union(
        v.literal('confirms'),
        v.literal('refutes'),
        v.literal('uncertain'),
      ),
    }),
  ),
};

export const statementSchema = {
  session: v.id('sessions'),
  topic: v.string(),
  claim: v.string(),
  before: v.optional(v.number()),
  top: v.optional(v.boolean()),
  checkStarted: v.optional(v.boolean()),
  check: v.optional(v.object(factCheckSchema)),
};

export const transcriptionSchema = {
  session: v.id('sessions'),
  user: v.string(),
  gladiaId: v.optional(v.string()),
  url: v.optional(v.string()),
  completedAt: v.optional(v.number()),
  billingTime: v.optional(v.number()),
  audioDuration: v.optional(v.number()),
};

export const creditSchema = {
  user: v.optional(v.string()),
  credit: v.int64(),
};

export default defineSchema({
  sessions: defineTable(sessionSchema).index('by_user', ['user']),
  statements: defineTable(statementSchema).index('by_session', ['session']),
  captions: defineTable(captionSchema)
    .index('by_session', ['session', 'start'])
    .index('by_utterance', ['session', 'utterance']),
  credits: defineTable(creditSchema).index('by_user', ['user']),
  usage: defineTable(usageSchema).index('by_session', ['session']),
  transcriptions: defineTable(transcriptionSchema)
    .index('by_session', ['session'])
    .index('by_user', ['user']),
});
