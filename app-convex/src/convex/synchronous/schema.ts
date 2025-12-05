import { defineSchema, defineTable } from 'convex/server';
import { v } from 'convex/values';
import { runIdValidator } from '@convex-dev/action-retrier';

export default defineSchema({
  threads: defineTable({
    key: v.string(),
    pid: runIdValidator,
    next: v.optional(
      v.object({
        handle: v.string(),
        args: v.optional(v.any()),
      }),
    ),
  })
    .index('by_key', ['key'])
    .index('by_pid', ['pid']),
});
