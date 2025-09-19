import { WorkflowManager } from '@convex-dev/workflow';
import { v } from 'convex/values';
import { components, internal } from './_generated/api';
import { internalAction } from './_generated/server';

export const workflow = new WorkflowManager(components.workflow);

function concatCaptions(captions: Array<{ text: string }>): string {
	return captions
		.map((c) => c.text)
		.join('\n')
		.trim();
}
export const sessionWorker = workflow.define({
	args: { session: v.id('sessions') },
	handler: async (step, { session }): Promise<void> => {
		while (await step.runQuery(internal.session.isRunning, { session })) {
			const cursor = await step.runQuery(internal.session.getCursor, { session });
			const captions = await step.runQuery(internal.caption.list, { session, cursor });
			const text = concatCaptions(captions);

			if (!text) {
				continue;
			}

			// console.log('Collected text:', text);
			const statements = await step.runAction(internal.statement.extract, { session, text });
			// console.log('Extracted statements:', statements);

			if (statements) {
				await step.runMutation(internal.session.updateCursor, {
					session,
					cursor: { after: captions[captions.length - 1].end }
				});

				// await Promise.all(
				// 	statements.map(({ _id, claim, counter }) =>
				// 		step.runAction(internal.pipeline.runFactChecker, { _id, claim, counter })
				// 	)
				// );
			}
		}
	}
});

export const factChecker = workflow.define({
	args: { _id: v.id('statements'), claim: v.string(), counter: v.string() },
	handler: async (step, statement): Promise<void> => {
		// Placeholder for fact-checking logic
		// You would implement the actual fact-checking here
		// For now, we just return the statement as is
		// In a real implementation, you might call an external API or service
		// to verify the claim and update the 'check' field accordingly
	}
});

export const runFactChecker = internalAction({
	args: { _id: v.id('statements'), claim: v.string(), counter: v.string() },
	handler: async (ctx, statement): Promise<void> => {
		await workflow.start(ctx, internal.pipeline.factChecker, statement);
	}
});
