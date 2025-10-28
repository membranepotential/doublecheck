import { defineSchema, defineTable } from 'convex/server';
import { v } from 'convex/values';

export const usageSchema = {
	session: v.id('sessions'),
	threadId: v.optional(v.string()),
	label: v.optional(v.string()),
	model: v.string(),
	usage: v.object({
		cache_creation: v.optional(
			v.object({ ephemeral_1h_input_tokens: v.number(), ephemeral_5m_input_tokens: v.number() })
		),
		cache_creation_input_tokens: v.optional(v.number()),
		cache_read_input_tokens: v.optional(v.number()),
		input_tokens: v.number(),
		output_tokens: v.number(),
		server_tool_use: v.optional(
			v.object({
				web_fetch_requests: v.number(),
				web_search_requests: v.number()
			})
		)
	})
};

export const sessionSchema = {
	user: v.string(),
	threadId: v.optional(v.string()),
	// legacy fields
	stopped: v.optional(v.number()),
	transcription: v.optional(
		v.object({
			id: v.string(),
			websocket: v.string(),
			billingTime: v.optional(v.number())
		})
	),
	worker: v.optional(v.any())
};

export const captionSchema = {
	session: v.id('sessions'),
	transcription: v.optional(v.string()),
	id: v.optional(v.string()), // legacy field, use utterance
	utterance: v.optional(v.string()),
	final: v.boolean(),
	start: v.number(),
	end: v.number(),
	language: v.optional(v.string()),
	text: v.string()
};

export const statementSchema = {
	session: v.id('sessions'),
	user: v.optional(v.string()), // legacy field
	topic: v.string(),
	claim: v.string(),
	check: v.optional(
		v.object({
			factual: v.union(v.literal('confirmed'), v.literal('refuted'), v.literal('uncertain')),
			conclusion: v.string(),
			sources: v.array(
				v.object({
					url: v.string(),
					summary: v.string(),
					corroboration: v.union(
						v.literal('confirms'),
						v.literal('refutes'),
						v.literal('uncertain')
					)
				})
			)
		})
	)
};

export const transcriptionSchema = {
	session: v.id('sessions'),
	id: v.string(),
	url: v.string(),
	completedAt: v.optional(v.number()),
	billingTime: v.optional(v.number())
};

export default defineSchema({
	sessions: defineTable(sessionSchema)
		.index('by_user', ['user'])
		.index('by_transcription', ['transcription.id']),
	statements: defineTable(statementSchema).index('by_session', ['session']),
	captions: defineTable(captionSchema)
		.index('by_session', ['session', 'start'])
		.index('by_utterance', ['session', 'utterance']),
	credits: defineTable({
		user: v.string(),
		credit: v.int64()
	}).index('by_user', ['user']),
	usage: defineTable(usageSchema).index('by_session', ['session']),
	transcriptions: defineTable(transcriptionSchema).index('by_session', ['session'])
});
