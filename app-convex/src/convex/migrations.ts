import { Migrations } from '@convex-dev/migrations';
import { components, internal } from './_generated/api.js';
import { type DataModel } from './_generated/dataModel.js';

export const migrations = new Migrations<DataModel>(components.migrations);
export const run = migrations.runner();

export const runAll = migrations.runner([
	internal.migrations.renameCaptionsUtteranceId,
	internal.migrations.removeUserFromStatements,
	internal.migrations.removeLegacyFieldsFromSessions,
	internal.migrations.moveTranscriptionsToSeparateTable
]);

export const moveTranscriptionsToSeparateTable = migrations.define({
	table: 'sessions',
	migrateOne: async (ctx, doc) => {
		if (doc.transcription) {
			await ctx.db.insert('transcriptions', {
				session: doc._id,
				id: doc.transcription.id,
				url: doc.transcription.websocket,
				completedAt: doc.stopped,
				billingTime: doc.transcription.billingTime
			});

			await ctx.db.patch(doc._id, { transcription: undefined });

			const captions = await ctx.runQuery(internal.caption.list, { session: doc._id });
			for (const caption of captions) {
				ctx.db.patch(caption._id, { transcription: doc.transcription.id });
			}
		}
	}
});

export const renameCaptionsUtteranceId = migrations.define({
	table: 'captions',
	migrateOne: async (ctx, doc) => {
		if (doc.id && !doc.utterance) {
			await ctx.db.patch(doc._id, { utterance: doc.id, id: undefined });
		}
	}
});

export const removeUserFromStatements = migrations.define({
	table: 'statements',
	migrateOne: async (ctx, doc) => {
		if ('user' in doc) {
			await ctx.db.patch(doc._id, { user: undefined });
		}
	}
});

export const removeLegacyFieldsFromSessions = migrations.define({
	table: 'sessions',
	migrateOne: async (ctx, doc) => {
		if ('stopped' in doc) {
			await ctx.db.patch(doc._id, { stopped: undefined });
		}

		if ('worker' in doc) {
			await ctx.db.patch(doc._id, { worker: undefined });
		}
	}
});
