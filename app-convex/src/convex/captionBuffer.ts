import { type Doc } from './_generated/dataModel';

export class CaptionBuffer {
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
