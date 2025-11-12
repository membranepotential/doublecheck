import { createThread, saveMessage } from '@convex-dev/agent';
import { v } from 'convex/values';

import { components, internal } from './_generated/api';
import {
  internalAction,
  internalMutation,
  type MutationCtx,
} from './_generated/server';
import type { Id } from './_generated/dataModel';

export const create = internalMutation({
  args: { session: v.id('sessions') },
  handler: async (ctx, { session }) => {
    const threadId = await createThread(ctx, components.agent, {
      userId: session,
    });
    ctx.db.patch(session, { threadId });
    return threadId;
  },
});

export async function processCaption(
  ctx: MutationCtx,
  session: Id<'sessions'>,
  text: string,
) {
  let { threadId } = await ctx.runQuery(internal.session.get, { session });

  if (!threadId) {
    threadId = await ctx.runMutation(internal.pipeline.create, { session });
  }

  console.log('Submitting caption to thread:', { session, threadId, text });
  const { messageId } = await saveMessage(ctx, components.agent, {
    userId: session,
    threadId,
    message: {
      role: 'user',
      content: text,
      // providerOptions: { anthropic: { cache_control: { type: 'ephemeral' } } },
    },
  });

  await ctx.scheduler.runAfter(0, internal.pipeline.process, {
    session,
    threadId,
    promptMessageId: messageId,
  });
}

export const process = internalAction({
  args: {
    session: v.id('sessions'),
    threadId: v.string(),
    promptMessageId: v.string(),
  },
  handler: async (ctx, { session, threadId, promptMessageId }) => {
    const response = await ctx.runAction(internal.agents.statements.generate, {
      userId: session,
      threadId,
      promptMessageId,
    });
    const statements = response?.object?.statements ?? [];

    await Promise.all(
      statements.map(async ({ topic, claim }) => {
        const statementId = await ctx.runMutation(internal.statement.insert, {
          session,
          topic,
          claim,
        });
        await ctx.scheduler.runAfter(0, internal.agents.check.run, {
          session,
          statement: statementId,
          claim,
        });
      }),
    );
  },
});

// TODO: clean up threads
