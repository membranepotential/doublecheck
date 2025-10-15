import { WorkflowManager, type WorkflowStep } from '@convex-dev/workflow';
import { v } from 'convex/values';

import { components, internal } from './_generated/api';
import type { Id } from './_generated/dataModel';

import { CaptionBuffer } from './captionBuffer';
import { configSchema, type Config } from './config';

export const workflow = new WorkflowManager(components.workflow);

async function collectCaptions(
	step: WorkflowStep,
	session: Id<'sessions'>,
	captionBuffer: CaptionBuffer
) {
	const captions = await step.runQuery(internal.caption.list, {
		session,
		after: captionBuffer.cursor
	});
	captionBuffer.addCaptions(captions);
}

async function processStatements(
	step: WorkflowStep,
	user: string,
	session: Id<'sessions'>,
	topics: Set<string>,
	captionBuffer: CaptionBuffer,
	config: Config
) {
	const prompt = captionBuffer.getPrompt();

	const statements = await step.runAction(internal.statement.extract.run, {
		user,
		session,
		text: prompt,
		topics: Array.from(topics),
		config: config.statementExtraction
	});

	if (statements.length) {
		captionBuffer.flushQuery();
	}

	return statements;
}

export const sessionWorker = workflow.define({
	args: { user: v.string(), session: v.id('sessions'), config: configSchema },
	handler: async (step, { user, session, config }): Promise<void> => {
		const captionBuffer = new CaptionBuffer(500, 50);
		const topics = new Set<string>();

		while (await step.runQuery(internal.session.isRunning, { session })) {
			const creditBalance = await step.runQuery(internal.credit.internalBalance, { user });
			if (creditBalance <= 0) {
				console.log(`User ${user} has insufficient credits. Stopping session worker.`);
				await step.runAction(internal.session.stop, { session });
				break;
			}

			await collectCaptions(step, session, captionBuffer);

			if (captionBuffer.queryReady()) {
				const statements = await processStatements(
					step,
					user,
					session,
					topics,
					captionBuffer,
					config
				);

				for (const stmt of statements) {
					topics.add(stmt.topic);
				}
			}
		}

		// Final processing after session ends
		await collectCaptions(step, session, captionBuffer);
		await processStatements(step, user, session, topics, captionBuffer, config);
	}
});
