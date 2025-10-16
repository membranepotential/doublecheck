import { v } from 'convex/values';

import { internal } from '../_generated/api';
import type { Doc, Id } from '../_generated/dataModel';
import { internalAction, type ActionCtx } from '../_generated/server';

const SYSTEM_PROMPT = `
  You compare the query statement with a list of statements and decide if the query statement is already contained in the input statements.
  Return the IDs of the input statements of which match the query exactly or semantically.
  Report the found duplicates with the 'ReturnDuplicates' tool.
  Do not compare the input statements with each other.
  If the query is not duplicate to any of the input statements, always return an empty list.

  For example:
    <statements>
      1adf53 London is larger than Paris
      34joh2 Berlin has more people than Vienna
      43kn3k Mumbai is in India
    </statements>

    1. Input: <query>More people live in Berlin than in Vienna</query> -> Output: 34joh2
    2. Input <query>Paris is larger than London</query> -> Output: 1adf53
    3. Input: <query>London is in England</query> -> Output:  
`.trim();

const DuplicatesSchema = {
	type: 'object',
	properties: {
		duplicates: {
			type: 'array',
			description: 'List of IDs of duplicate statements',
			items: {
				type: 'string'
			}
		}
	},
	required: ['duplicates']
};

function collectDuplicates(response: any) {
	const collectedDuplicates: string[] = [];
	for (const msg of response.content) {
		if (msg.type === 'tool_use' && msg.name === 'ReturnDuplicates') {
			const { duplicates } = msg.input || {};
			collectedDuplicates.push(...duplicates);
		}
	}
	return collectedDuplicates;
}

async function queryDuplicates(
	ctx: ActionCtx,
	session: Id<'sessions'>,
	query: string,
	others: Doc<'statements'>[]
) {
	if (others.length === 0) {
		return [];
	}

	const statements =
		'<statements>\n' + others.map((s) => `${s._id} ${s.claim}`).join('\n') + '\n</statements>\n';
	const prompt = {
		role: 'user',
		content: [{ type: 'text', text: statements + `<query>${query}</query>` }]
	};

	// @ts-ignore
	const response = await ctx.runAction(internal.anthropic.message, {
		session,
		query: {
			model: 'claude-3-5-haiku-latest',
			max_tokens: 4000,
			temperature: 0,
			system: SYSTEM_PROMPT,
			tools: [
				{
					type: 'custom',
					name: 'ReturnDuplicates',
					description: 'Return the IDs of duplicate or negated statements',
					input_schema: DuplicatesSchema
				}
			],
			messages: [prompt]
		}
	});

	console.log('Duplicate detection response:', JSON.stringify(response.content));

	if (!response.content || response.content.length === 0) {
		return [];
	}

	return collectDuplicates(response);
}

// Find duplicate statements
export const find = internalAction({
	args: { user: v.string(), session: v.id('sessions'), claim: v.string() },
	handler: async (ctx, { user, session, claim }): Promise<string[]> => {
		const others = await ctx.runQuery(internal.statement.list, { user, session });
		return await queryDuplicates(ctx, session, claim, others);
	}
});
