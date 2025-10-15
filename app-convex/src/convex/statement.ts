import { v } from 'convex/values';

import { internal } from './_generated/api';
import type { Doc, Id } from './_generated/dataModel';
import {
	type ActionCtx,
	internalAction,
	internalMutation,
	internalQuery
} from './_generated/server';

import { anthropicConfigSchema, type AnthropicConfig } from './config';
import { workflow } from './pipeline';

const SYSTEM_PROMPT = `
You extract statements from the <query> section.
Each statement is a full sentence that contains a single verifiable/falsifiable claim.

The previous context of the text is given in <context> tags; do not extract statements from the <context> section.
Use the <context> to resolve and replace pronouns and other references in the <query>.
Do not extract duplicate statements.

You also state the topic of the conversational context of the statements.
Existing topics are given as set in <topic> tags.
Prefer using existing topics, but add new topics when the conversation can not be classified as an existing one.
Keep the topics as general as possible.
Each topic should comprise a single idea and apply to a large portion of the input.

Use the NewTopic tool to emit new topics.
Use the ReturnStatement tool to emit a found statement.
If no statements are found, do not output anything.
`.trim();

const NewTopicSchema = {
	type: 'object',
	properties: {
		topic: {
			type: 'string',
			description:
				'Short descriptive name of the topic, referring to a single, general idea or concept, without constraints or extensions'
		}
	},
	required: ['topic']
};

function buildStatementSchema(topics: Set<string>) {
	return {
		type: 'object',
		properties: {
			claim: {
				type: 'string',
				description: 'The claim made by the statement'
			},
			topic: {
				type: 'string',
				description: 'The conversation topic during which the statement was made',
				enum: Array.from(topics)
			}
		},
		required: ['claim', 'topic']
	};
}

async function runClaimExtraction(
	ctx: ActionCtx,
	session: Id<'sessions'>,
	text: string,
	config: AnthropicConfig,
	topics?: Set<string>
) {
	topics = topics ?? new Set<string>();
	const topicsString = topics?.size
		? Array.from(topics)
				.map((t) => `<topic>${t}</topic>`)
				.join('\n') + '\n'
		: '';

	const prompt = {
		role: 'user',
		content: [{ type: 'text', text: `${topicsString}${text.trim()}` }]
	};
	console.debug('Running claim extraction with prompt:', prompt.content[0].text);

	// @ts-ignore
	return await ctx.runAction(internal.anthropic.message, {
		session,
		query: {
			// model: 'claude-3-5-haiku-latest',
			model: config.model,
			max_tokens: config.maxTokens,
			temperature: config.temperature,
			system: SYSTEM_PROMPT,
			messages: [prompt],
			tools: [
				{
					type: 'custom',
					name: 'NewTopic',
					description: 'Emit a new topic',
					input_schema: NewTopicSchema
				},
				{
					type: 'custom',
					name: 'ReturnStatement',
					description: 'Emit a verifiable/falsifiable statement',
					input_schema: buildStatementSchema(topics)
				}
			]
		}
	});
}

function collectTopics(response: any, topics?: Set<string>) {
	topics = topics ?? new Set<string>();
	const newTopics = new Set<string>();

	for (const msg of response.content) {
		if (msg.type === 'tool_use' && msg.name === 'NewTopic') {
			const topic = msg.input?.topic;
			if (topic && !topics.has(topic)) {
				topics.add(topic);
				newTopics.add(topic);
			}
		}
	}
	return { topics, new: newTopics };
}

function collectStatements(response: any) {
	const statements = [];
	for (const msg of response.content) {
		if (msg.type === 'tool_use' && msg.name === 'ReturnStatement') {
			const { claim, topic } = msg.input || {};
			if (claim && topic) {
				statements.push({ claim, topic });
			}
		}
	}
	return statements;
}

export async function extractClaimsFromText(
	ctx: ActionCtx,
	session: Id<'sessions'>,
	text: string,
	config: AnthropicConfig,
	topics?: Set<string>
) {
	topics = topics ?? new Set<string>();

	let response = await runClaimExtraction(ctx, session, text, config, topics);

	// Add new topics to the topic set
	const { topics: updatedTopics, new: newTopics } = collectTopics(response, topics);

	// If new topics were found, re-run the extraction to find statements under the new topics
	if (newTopics.size > 0) {
		response = await runClaimExtraction(ctx, session, text, config, updatedTopics);
	}

	// Extract statements from the response
	return collectStatements(response);
}

async function findDuplicates(
	ctx: ActionCtx,
	session: Id<'sessions'>,
	query: { claim: string },
	others: Doc<'statements'>[]
) {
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

	const statements =
		'<statements>\n' + others.map((s) => `${s._id} ${s.claim}`).join('\n') + '\n</statements>\n';
	const prompt = {
		role: 'user',
		content: [{ type: 'text', text: statements + `<query>${query.claim}</query>` }]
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

	if (!response.content || response.content.length === 0) {
		return [];
	}

	const msg = response.content[0];
	if (msg.type == 'text') {
		return msg.text.trim().split(/\s+/);
	}

	return [];
}

export const insert = internalMutation({
	args: { user: v.string(), session: v.id('sessions'), topic: v.string(), claim: v.string() },
	handler: async (ctx, statement): Promise<Id<'statements'>> => {
		return await ctx.db.insert('statements', statement);
	}
});

export const extract = internalAction({
	args: {
		user: v.string(),
		session: v.id('sessions'),
		text: v.string(),
		topics: v.optional(v.array(v.string())),
		config: anthropicConfigSchema
	},
	handler: async (
		ctx,
		{ user, session, text, topics, config }
	): Promise<Array<Doc<'statements'>>> => {
		const topicSet = topics ? new Set<string>(topics) : undefined;
		const statements = await extractClaimsFromText(ctx, session, text, config, topicSet);

		const docs = [];
		for (const stmt of statements) {
			console.log('Extracted statement:', stmt);
			const doc = await ctx.runAction(internal.statement.create, { user, session, ...stmt });
			if (doc) {
				docs.push(doc);
			}
		}

		return docs;
	}
});

export const updateCheck = internalMutation({
	args: {
		statement: v.id('statements'),
		factual: v.union(v.literal('confirmed'), v.literal('refuted'), v.literal('uncertain')),
		conclusion: v.string(),
		sources: v.array(
			v.object({
				url: v.string(),
				summary: v.string(),
				corroboration: v.union(v.literal('confirms'), v.literal('refutes'), v.literal('uncertain'))
			})
		)
	},
	handler: async (ctx, { statement, ...check }) => {
		await ctx.db.patch(statement, { check });
	}
});

// Get a statement by ID
export const get = internalQuery({
	args: { statement: v.id('statements') },
	handler: async (ctx, { statement }) => {
		return await ctx.db.get(statement);
	}
});

export const list = internalQuery({
	args: { user: v.string(), session: v.id('sessions') },
	handler: async (ctx, { user, session }) => {
		return await ctx.db
			.query('statements')
			.withIndex('by_session', (q) => q.eq('user', user).eq('session', session))
			.collect();
	}
});

export const create = internalAction({
	args: { user: v.string(), session: v.id('sessions'), topic: v.string(), claim: v.string() },
	handler: async (ctx, statement): Promise<Doc<'statements'> | null> => {
		// Check for duplicates
		const others = await ctx.runQuery(internal.statement.list, {
			user: statement.user,
			session: statement.session
		});
		const duplicates = await findDuplicates(ctx, statement.session, statement, others);
		if (duplicates.length > 0) {
			console.log(`Discarding duplicate statement: '${statement.claim}'`);
			return null;
		}

		// Save statement
		const statementId = await ctx.runMutation(internal.statement.insert, statement);

		// Run fact check
		await workflow.start(ctx, internal.check.check, {
			session: statement.session,
			statement: statementId,
			claim: statement.claim
		});

		return await ctx.runQuery(internal.statement.get, { statement: statementId });
	}
});
