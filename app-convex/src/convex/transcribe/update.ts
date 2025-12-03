import { v } from 'convex/values';

import type { Id } from '../_generated/dataModel';
import { internalMutation, type MutationCtx } from '../_generated/server';

import { scheduleSessionNamer } from '../agents/sessionNamer';
import { transcriptionRuntimeByUser } from '../credit';
import type { Transcription } from '../types';

export async function insert(
  ctx: MutationCtx,
  transcription: {
    user: string;
    session: Id<'sessions'>;
    audioDuration?: number;
  },
) {
  const transcriptionId = await ctx.db.insert('transcriptions', transcription);

  // Add to aggregate (using migration-safe method)
  const doc = (await ctx.db.get(transcriptionId))!;
  await transcriptionRuntimeByUser.insertIfDoesNotExist(ctx, doc);

  return transcriptionId;
}

export async function update(
  ctx: MutationCtx,
  transcriptionId: Id<'transcriptions'>,
  updates: Partial<
    Pick<
      Transcription,
      'gladiaId' | 'url' | 'completedAt' | 'billingTime' | 'audioDuration'
    >
  >,
): Promise<Transcription> {
  const oldDoc = await ctx.db.get(transcriptionId);
  if (!oldDoc) {
    throw new Error('Transcription not found');
  }

  await ctx.db.patch(transcriptionId, updates);

  // Update aggregate
  const newDoc = (await ctx.db.get(transcriptionId))!;
  await transcriptionRuntimeByUser.replaceOrInsert(ctx, oldDoc, newDoc);

  return newDoc;
}

export async function delete_(
  ctx: MutationCtx,
  transcriptionId: Id<'transcriptions'>,
) {
  const old = await ctx.db.get(transcriptionId);
  if (!old) {
    throw new Error('Transcription not found');
  }
  await ctx.db.delete(transcriptionId);

  // Update aggregate
  await transcriptionRuntimeByUser.deleteIfExists(ctx, old);
}

/* Update transcription when started processing */
export const afterStart = internalMutation({
  args: {
    transcriptionId: v.id('transcriptions'),
    gladiaId: v.string(),
    url: v.string(),
  },
  handler: async (ctx, { transcriptionId, gladiaId, url }) => {
    await update(ctx, transcriptionId, { gladiaId, url });
  },
});

/* Update transcription when completed */
export const complete = internalMutation({
  args: {
    transcriptionId: v.id('transcriptions'),
    completedAt: v.number(),
    billingTime: v.number(),
  },
  handler: async (ctx, { transcriptionId, completedAt, billingTime }) => {
    if (billingTime == 0) {
      // Delete empty transcription
      await delete_(ctx, transcriptionId);
      return;
    }

    // Save metadata
    const transcription = await update(ctx, transcriptionId, {
      completedAt,
      billingTime,
      url: undefined,
    });

    // If transcription has minimum duration, update the session name
    if (billingTime > 10) {
      await scheduleSessionNamer(ctx, transcription.session);
    }
  },
});
