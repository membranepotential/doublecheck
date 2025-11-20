import { Migrations } from '@convex-dev/migrations';
import { components } from './_generated/api.js';
import { type DataModel } from './_generated/dataModel.js';

export const migrations = new Migrations<DataModel>(components.migrations);
export const run = migrations.runner();

export const runAll = migrations.runner([]);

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

export const removeThreadIdFromSessions = migrations.define({
  table: 'sessions',
  migrateOne: async (ctx, session) => {
    if (session.threadId !== undefined) {
      await ctx.db.patch(session._id, { threadId: undefined });
    }
  },
});
