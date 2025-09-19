import { defineSchema, defineTable } from 'convex/server';
import { v } from 'convex/values';

export default defineSchema({
	sessions: defineTable({
		state: v.union(v.literal('running'), v.literal('stopped')),
		websocket: v.string(),
		// Points to the timestamp and text offset of the first unprocessed caption
		cursor: v.object({ after: v.number(), pos: v.number() })
	}),
	statements: defineTable({
		session: v.id('sessions'),
		topic: v.string(),
		text: v.string(),
		check: v.optional(
			v.object({
				factual: v.union(v.literal('confirmed'), v.literal('refuted'), v.literal('uncertain')),
				summary: v.string(),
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
