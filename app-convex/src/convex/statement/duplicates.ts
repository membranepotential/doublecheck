import { v } from 'convex/values';

import { internal } from '../_generated/api';
import type { Doc, Id } from '../_generated/dataModel';
import { internalAction, type ActionCtx } from '../_generated/server';

const SYSTEM_PROMPT = `
  You compare statements and find duplicates.
  Compare the <query> with the <statements> and output the IDs of all duplicate statements and negated statements.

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

async function queryDuplicates(
	ctx: ActionCtx,
	session: Id<'sessions'>,
	query: string,
	others: Doc<'statements'>[]
) {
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
			messages: [prompt]
		}
	});

	console.log('Duplicate detection response:', JSON.stringify(response.content));

	if (!response.content || response.content.length === 0) {
		return [];
	}

	const msg = response.content[0];
	if (msg.type == 'text') {
		return msg.text.trim().split(/\s+/);
	}

	return [];
}

// Find duplicate statements
export const find = internalAction({
	args: { user: v.string(), session: v.id('sessions'), claim: v.string() },
	handler: async (ctx, { user, session, claim }): Promise<string[]> => {
		const others = await ctx.runQuery(internal.statement.list, { user, session });
		return await queryDuplicates(ctx, session, claim, others);
	}
});
