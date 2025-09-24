import { WorkflowManager } from '@convex-dev/workflow';
import { v } from 'convex/values';
import { components, internal } from './_generated/api';
import { Doc } from './_generated/dataModel';
import { internalAction } from './_generated/server';

export const workflow = new WorkflowManager(components.workflow);

class CaptionBuffer {
	context: string = '';
	query: Doc<'captions'>[] = [];

	maxContextLength: number;
	minQueryLength: number;

	cursor: number = 0;

	constructor(maxContextLength: number, minQueryLength: number) {
		this.maxContextLength = maxContextLength;
		this.minQueryLength = minQueryLength;
	}

	addCaptions(captions: Doc<'captions'>[]) {
		for (const caption of captions) {
			this.query.push(caption);
			this.cursor = caption.end;
		}
	}

	pruneContext() {
		this.context = this.context.slice(-this.maxContextLength);

		// Split on word boundary to avoid cutting words in half
		const firstSpace = this.context.match(/\s/);
		if (firstSpace && firstSpace.index) {
			this.context = this.context.slice(firstSpace.index + 1);
		}
	}

	concatQuery(): string {
		return this.query
			.map((c) => c.text)
			.join(' ')
			.trim();
	}

	queryLength(): number {
		return this.query.reduce((acc, c) => acc + c.text.length, 0);
	}

	isValid(): boolean {
		this.pruneContext();
		return this.queryLength() >= this.minQueryLength;
	}

	getPrompt(): string | null {
		if (!this.isValid()) {
			return null;
		}

		const contextPrompt = this.context.length ? `<context>${this.context}</context>\n` : ``;
		const queryPrompt = `<query>${this.concatQuery()}</query>`;
		return `${contextPrompt}${queryPrompt}`;
	}

	flushQuery() {
		this.context += ' ' + this.concatQuery();
		this.pruneContext();
		this.query = [];
	}
}

export const sessionWorker = workflow.define({
	args: { session: v.id('sessions') },
	handler: async (step, { session }): Promise<void> => {
		const captionBuffer = new CaptionBuffer(500, 50);

		while (await step.runQuery(internal.session.isRunning, { session })) {
			const captions = await step.runQuery(internal.caption.list, {
				session,
				after: captionBuffer.cursor
			});

			if (!captions.length) {
				continue;
			}

			captionBuffer.addCaptions(captions);

			const prompt = captionBuffer.getPrompt();
			if (!prompt) {
				continue;
			}

			// console.log('Collected text:', text);
			const statements = await step.runAction(internal.statement.extract, {
				session,
				text: prompt
			});
			// console.log('Extracted statements:', statements);

			if (statements.length) {
				captionBuffer.flushQuery();
				await Promise.all(
					statements.map(({ _id, claim }) =>
						step.runAction(internal.pipeline.runFactChecker, { _id, claim })
					)
				);
			}
		}
	}
});

export const factChecker = workflow.define({
	args: { _id: v.id('statements'), claim: v.string() },
	handler: async (step, { _id, claim }): Promise<void> => {
		await step.runAction(internal.check.check, { statement: _id, claim });
	}
});

export const runFactChecker = internalAction({
	args: { _id: v.id('statements'), claim: v.string() },
	handler: async (ctx, statement): Promise<void> => {
		await workflow.start(ctx, internal.pipeline.factChecker, statement);
	}
});
