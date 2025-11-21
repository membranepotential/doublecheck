import { Migrations } from '@convex-dev/migrations';
import { components, internal } from './_generated/api.js';
import { type DataModel } from './_generated/dataModel.js';
import { transcriptionRuntimeByUser } from './credit';

export const migrations = new Migrations<DataModel>(components.migrations);
export const run = migrations.runner();

export const runAll = migrations.runner([
  internal.migrations.addUserToTranscriptions,
  internal.migrations.backfillTranscriptionRuntimeAggregate,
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
    // Insert into aggregate (using migration-safe method)
    await transcriptionRuntimeByUser.insertIfDoesNotExist(ctx, transcription);
  },
});
