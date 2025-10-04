import { WorkflowManager } from '@convex-dev/workflow';
import { v } from 'convex/values';
import { components, internal } from './_generated/api';
import { type Doc } from './_generated/dataModel';
import { internalAction } from './_generated/server';
import { anthropicConfigSchema, configSchema } from './config';

export const workflow = new WorkflowManager(components.workflow);

class CaptionBuffer {
	context: string = '';
	query: Doc<'captions'>[] = [];

	maxContextLength: number;
	minQueryLength: number;
	queryLength: number = 0;
	cursor: number = 0;

	constructor(maxContextLength: number, minQueryLength: number) {
		this.maxContextLength = maxContextLength;
		this.minQueryLength = minQueryLength;
	}

	addCaptions(captions: Doc<'captions'>[]) {
		for (const caption of captions) {
			this.query.push(caption);
			this.queryLength += caption.text.length;
			this.cursor = caption.end;
		}
	}

	pruneContext() {
		if (this.context.length > this.maxContextLength) {
			this.context = this.context.slice(-this.maxContextLength);

			// Split on word boundary to avoid cutting words in half
			const firstSpace = this.context.match(/\s/);
			if (firstSpace && firstSpace.index) {
				this.context = this.context.slice(firstSpace.index + 1);
			}
		}
	}

	concatQuery(): string {
		return this.query
			.map((c) => c.text)
			.join(' ')
			.trim();
	}

	queryReady(): boolean {
		return this.queryLength >= this.minQueryLength;
	}

	getPrompt(): string {
		this.pruneContext();
		const contextPrompt = this.context.length ? `<context>${this.context}</context>\n` : ``;
		const queryPrompt = `<query>${this.concatQuery()}</query>`;
		return `${contextPrompt}${queryPrompt}`;
	}

	flushQuery() {
		this.context += ' ' + this.concatQuery();
		this.pruneContext();

		this.query = [];
		this.queryLength = 0;
	}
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
				await step.runAction(internal.session.internalStop, { session });
				break;
			}

			const captions = await step.runQuery(internal.caption.list, {
				user,
				session,
				after: captionBuffer.cursor
			});

			if (!captions.length) {
				continue;
			}

			captionBuffer.addCaptions(captions);

			if (captionBuffer.queryReady()) {
				const prompt = captionBuffer.getPrompt();

				// console.log('Collected text:', text);
				const statements = await step.runAction(internal.statement.extract, {
					user,
					session,
					text: prompt,
					config: config.statementExtraction,
					topics: Array.from(topics)
				});
				// console.log('Extracted statements:', statements);

				if (statements.length) {
					captionBuffer.flushQuery();

					for (const stmt of statements) {
						topics.add(stmt.topic);
					}

					await step.runAction(internal.pipeline.runFactChecker, {
						statements: statements.map((s) => ({ _id: s._id, claim: s.claim })),
						config: config.factChecking
					});
				}
			}
		}
	}
});

export const factChecker = workflow.define({
	args: {
		statements: v.array(v.object({ _id: v.id('statements'), claim: v.string() })),
		config: anthropicConfigSchema
	},
	handler: async (step, { statements, config }): Promise<void> => {
		await Promise.all(
			statements.map(({ _id, claim }) =>
				step.runAction(internal.check.check, {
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
		statements: v.array(v.object({ _id: v.id('statements'), claim: v.string() })),
		config: anthropicConfigSchema
	},
	handler: async (ctx, args): Promise<void> => {
		await workflow.start(ctx, internal.pipeline.factChecker, args);
	}
});
