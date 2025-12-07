import { Migrations } from '@convex-dev/migrations';
import { components, internal } from './_generated/api.js';
import { type DataModel } from './_generated/dataModel.js';
import { transcriptionRuntimeByUser } from './credit';
import { delete_ as deleteTranscription } from './transcribe/update';

export const migrations = new Migrations<DataModel>(components.migrations);
export const run = migrations.runner();

export const runAll = migrations.runner([
  internal.migrations.deleteEmptySessions,
  internal.migrations.addUserToTranscriptions,
  internal.migrations.deleteTranscriptionsWithoutSession,
  internal.migrations.clearUrlFromCompletedTranscriptions,
  internal.migrations.backfillTranscriptionRuntimeAggregate,
  internal.migrations.removeTopFromStatements,
]);

export const deleteEmptySessions = migrations.define({
  table: 'sessions',
  migrateOne: async (ctx, session) => {
    const firstCaption = await ctx.db
      .query('captions')
      .withIndex('by_session', (q) => q.eq('session', session._id))
      .first();

    if (firstCaption === null) {
      await ctx.db.delete(session._id);
    }
  },
});

/**
 * Add user field to existing transcriptions.
 *
 * Populates the user field by looking up the session's user.
 * Must run before backfillTranscriptionRuntimeAggregate.
 *
 * Run with: npx convex run migrations:addUserToTranscriptions
 */
export const addUserToTranscriptions = migrations.define({
  table: 'transcriptions',
  migrateOne: async (ctx, transcription) => {
    // Get the user from the session
    const session = await ctx.db.get(transcription.session);
    if (!session) {
      console.warn(
        `Session ${transcription.session} not found for transcription ${transcription._id}`,
      );
      return;
    }
    return { user: session.user };
  },
});

/* Delete transcriptions whithout a valid session. */
export const deleteTranscriptionsWithoutSession = migrations.define({
  table: 'transcriptions',
  migrateOne: async (ctx, transcription) => {
    const session = await ctx.db.get(transcription.session);
    if (!session) {
      // Delete transcription if session does not exist
      await deleteTranscription(ctx, transcription._id);
    }
  },
});

/* Clear url from completed transcriptions */
export const clearUrlFromCompletedTranscriptions = migrations.define({
  table: 'transcriptions',
  migrateOne: async (_ctx, transcription) => {
    if (transcription.completedAt && transcription.url) {
      return { url: undefined };
    }
  },
});

/**
 * Backfill transcription runtime aggregate with existing data.
 *
 * This migration populates the aggregate with all existing transcription records,
 * enabling O(log(n)) balance calculations instead of O(n*m) nested loops.
 *
 * Run with: npx convex run migrations:backfillTranscriptionRuntimeAggregate
 */
export const backfillTranscriptionRuntimeAggregate = migrations.define({
  table: 'transcriptions',
  migrateOne: async (ctx, transcription) => {
    await transcriptionRuntimeByUser.insertIfDoesNotExist(ctx, transcription);
  },
});

export const removeTopFromStatements = migrations.define({
  table: 'statements',
  migrateOne: async () => {
    return { top: undefined };
  },
});
