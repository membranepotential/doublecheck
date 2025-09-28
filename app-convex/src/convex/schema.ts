import { vWorkflowId } from '@convex-dev/workflow';
import { defineSchema, defineTable } from 'convex/server';
import { v } from 'convex/values';

export const captionSchema = {
	user: v.string(),
	session: v.id('sessions'),
	id: v.string(),
	final: v.boolean(),
	start: v.number(),
	end: v.number(),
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

export default defineSchema({
	sessions: defineTable({
		user: v.string(),
		state: v.union(v.literal('running'), v.literal('stopped')),
		transcription: v.object({
			id: v.string(),
			websocket: v.string()
		}),
		worker: v.optional(vWorkflowId)
	}).index('by_user', ['user']),
	statements: defineTable(statementSchema).index('by_session', ['user', 'session']),
	captions: defineTable(captionSchema)
		.index('by_session', ['user', 'session', 'start'])
		.index('by_utterance', ['user', 'session', 'id'])
});
