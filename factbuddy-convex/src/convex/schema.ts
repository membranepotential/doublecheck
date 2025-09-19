import { vWorkflowId } from '@convex-dev/workflow';
import { defineSchema, defineTable } from 'convex/server';
import { v } from 'convex/values';

export default defineSchema({
	sessions: defineTable({
		state: v.union(v.literal('running'), v.literal('stopped')),
		transcription: v.object({
			id: v.string(),
			websocket: v.string()
		}),
		worker: v.optional(vWorkflowId),
		cursor: v.object({ after: v.number() })
	}),
	statements: defineTable({
		session: v.id('sessions'),
		topic: v.string(),
		claim: v.string(),
		counter: v.string(),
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
	}).index('by_session', ['session']),
	captions: defineTable({
		session: v.id('sessions'),
		start: v.number(),
		end: v.number(),
		text: v.string()
	}).index('by_session', ['session', 'start'])
});
