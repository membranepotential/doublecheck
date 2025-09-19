import { WorkflowManager } from '@convex-dev/workflow';
import { v } from 'convex/values';
import { components, internal } from './_generated/api';
import { internalAction } from './_generated/server';
import { Doc } from './_generated/dataModel';

export const workflow = new WorkflowManager(components.workflow);

export const pipeline = workflow.define({
	args: {
		session: v.id('sessions')
	},
	handler: async (step, { session }): Promise<void> => {
		const text = await step.runAction(internal.transcribe.collectCaptions, { session });
		const statements = await step.runAction(internal.pipeline.findStatements, { text });

		if (statements) {
			await Promise.all(
				statements.map((stmt) => step.runAction(internal.pipeline.runFactCheck, stmt))
			);
		}
	}
});

export const findStatements = internalAction({
	args: { text: v.string() },
	handler: async (ctx, { text }): Promise<Array<Doc<'statements'>>> => {
		return [];
	}
});

export const runFactCheck = internalAction({
	args: { session: v.id('sessions'), text: v.string() },
	handler: async (ctx, { session, text }): Promise<null | Doc<'statements'>['check']> => {
		return null;
	}
});
