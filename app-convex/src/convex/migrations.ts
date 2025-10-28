import { Migrations } from '@convex-dev/migrations';
import { components, internal } from './_generated/api.js';
import { type DataModel } from './_generated/dataModel.js';

export const migrations = new Migrations<DataModel>(components.migrations);
export const run = migrations.runner();

export const runAll = migrations.runner([
	internal.migrations.renameGladiaIdForTranscriptions,
	internal.migrations.updateTranscriptionIdForCaptions
]);

export const renameGladiaIdForTranscriptions = migrations.define({
	table: 'transcriptions',
	migrateOne: async (ctx, doc) => {
		if (!doc.gladiaId) {
			await ctx.db.patch(doc._id, {
				gladiaId: doc.id,
				id: undefined
			});
		}
	}
});

export const updateTranscriptionIdForCaptions = migrations.define({
	table: 'transcriptions',
	migrateOne: async (ctx, doc) => {
		const captions = ctx.db
			.query('captions')
			.withIndex('by_session', (q) => q.eq('session', doc.session))
			.filter((q) => q.eq(q.field('transcription'), doc.gladiaId));

		for await (const caption of captions) {
			ctx.db.patch(caption._id, { transcription: doc._id });
		}
	}
});
