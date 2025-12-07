import {
  ActionRetrier,
  type RunId,
  runIdValidator,
  runResultValidator,
} from '@convex-dev/action-retrier';
import type { FunctionArgs, FunctionHandle } from 'convex/server';
import { v } from 'convex/values';

import { components, internal } from './_generated/api';
import {
  internalMutation,
  mutation,
  type MutationCtx,
} from './_generated/server';

const retrier = new ActionRetrier(components.actionRetrier);

/**
 * Get a thread by key
 */
export async function getThread(ctx: MutationCtx, key: string) {
  return await ctx.db
    .query('threads')
    .withIndex('by_key', (q) => q.eq('key', key))
    .first();
}

/**
 * Called by action-retrier when an action completes.
 * This is a fallback cleanup in case the action doesn't call the loop function.
 */
export const onComplete = internalMutation({
  args: { runId: runIdValidator, result: runResultValidator },
  handler: async (ctx, { runId }) => {
    // Find the thread that owns this run
    const thread = await ctx.db
      .query('threads')
      .withIndex('by_pid', (q) => q.eq('pid', runId))
      .first();

    if (!thread) {
      return;
    }

    if (thread.next) {
      // Launch queued action
      console.debug(
        `Launching queued synchronous action for key ${thread.key}`,
      );
      const { handle, args } = thread.next;
      await launch(ctx, thread.key, handle as FunctionHandle<'action'>, args);
    } else {
      // Delete thread
      await ctx.db.delete(thread._id);
    }
  },
});

/**
 * Launch an action and track it in a thread
 */
async function launch<F extends FunctionHandle<'action'>>(
  ctx: MutationCtx,
  key: string,
  func: F,
  args: FunctionArgs<F>,
) {
  const pid: RunId = await retrier.run(
    ctx,
    func as FunctionHandle<'action'>,
    args,
    { onComplete: internal.lib.onComplete },
  );

  const thread = await getThread(ctx, key);
  if (!thread) {
    // No existing thread, create one
    await ctx.db.insert('threads', { key, pid });
  } else {
    // Clear next
    await ctx.db.patch(thread._id, { pid, next: undefined });
  }

  return pid;
}

/**
 * Schedule an action to run synchronously (only one instance at a time).
 *
 * If no instance is currently running, the action is launched immediately.
 * If an instance is running, the action will be launched after the current run
 */
export const schedule = mutation({
  args: { key: v.string(), func: v.string(), args: v.optional(v.any()) },
  handler: async (ctx, { key, func, args }) => {
    const thread = await getThread(ctx, key);

    if (!thread || !thread.pid) {
      // No current thread, launch function immediately
      // console.debug(`Launching synchronous action immediately for key ${key}`);
      await launch(ctx, key, func as FunctionHandle<'action'>, args);
    } else if (thread.pid && !thread.next) {
      // Currently running, schedule for after
      // console.debug(`Scheduling synchronous action for key ${key}`);
      const next = { handle: func, args };
      await ctx.db.patch(thread._id, { next });
    } else {
      // Run is already scheduled
      // If thread.pid exists and thread.next is already set, do nothing
      // console.debug(`Dropping synchronous action for key ${key}`);
    }
  },
});
