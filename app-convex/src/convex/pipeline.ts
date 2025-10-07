import { WorkflowManager, WorkflowStep } from '@convex-dev/workflow';
import { v } from 'convex/values';
import { components, internal } from './_generated/api';
import { internalAction } from './_generated/server';
import { anthropicConfigSchema, configSchema } from './config';
import { CaptionBuffer } from './captionBuffer';
import { Id } from './_generated/dataModel';
import { type Config } from './config';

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

	const statements = await step.runAction(internal.statement.extract, {
		user,
		session,
		text: prompt,
		topics: Array.from(topics),
		config: config.statementExtraction
	});

	if (statements.length) {
		captionBuffer.flushQuery();

		await step.runAction(internal.pipeline.runFactChecker, {
			statements: statements.map(({ _id, session, claim }) => ({ _id, session, claim })),
			config: config.factChecking
		});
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

export const factChecker = workflow.define({
	args: {
		statements: v.array(
			v.object({ _id: v.id('statements'), session: v.id('sessions'), claim: v.string() })
		),
		config: anthropicConfigSchema
	},
	handler: async (step, { statements, config }): Promise<void> => {
		await Promise.all(
			statements.map(({ _id, session, claim }) =>
				step.runAction(internal.check.check, {
					session,
					statement: _id,
					claim,
					config
				})
			)
		);
	}
});

export const runFactChecker = internalAction({
	args: {
		statements: v.array(
			v.object({ _id: v.id('statements'), session: v.id('sessions'), claim: v.string() })
		),
		config: anthropicConfigSchema
	},
	handler: async (ctx, args): Promise<void> => {
		await workflow.start(ctx, internal.pipeline.factChecker, args);
	}
});
