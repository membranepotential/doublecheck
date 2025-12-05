import { v } from 'convex/values';
import { internalAction } from './_generated/server';

/**
 * Test action that simulates work
 */
export const testAction = internalAction({
  args: { delay: v.optional(v.number()) },
  handler: async (_ctx, { delay = 100 }) => {
    // Simulate work
    await new Promise((resolve) => setTimeout(resolve, delay));
  },
});
