import { vWorkflowId } from '@convex-dev/workflow';
import { defineSchema, defineTable } from 'convex/server';
import { v } from 'convex/values';

export const usageSchema = {
	session: v.id('sessions'),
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
	stopped: v.optional(v.number()),
	transcription: v.optional(
		v.object({
			id: v.string(),
			websocket: v.string(),
			billingTime: v.optional(v.number())
		})
	),
	worker: v.optional(v.union(vWorkflowId, v.id('_scheduled_functions'))),
	cursor: v.optional(
		v.object({
			context: v.object({
				after: v.number(),
				offset: v.number()
			}),
			query: v.object({
				after: v.number(),
				offset: v.number()
			})
		})
	)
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
	user: v.string(),
	session: v.id('sessions'),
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
	statements: defineTable(statementSchema).index('by_session', ['user', 'session']),
	captions: defineTable(captionSchema)
		.index('by_session', ['session', 'start'])
		.index('by_utterance', ['session', 'utterance']),
	credits: defineTable({
		user: v.string(),
		credit: v.int64()
	}).index('by_user', ['user']),
	usage: defineTable(usageSchema).index('by_session', ['session']),
	transcriptions: defineTable(transcriptionSchema).index('by_session', ['session', 'id'])
});
