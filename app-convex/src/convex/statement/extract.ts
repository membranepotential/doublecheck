import { v } from 'convex/values';

import { internal } from '../_generated/api';
import type { Doc, Id } from '../_generated/dataModel';
import { internalAction, internalQuery, type ActionCtx } from '../_generated/server';

import { defaultConfig } from '../config';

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
	context: string,
	query: string,
	topics?: Set<string>
) {
	const config = defaultConfig.statementExtraction;

	topics = topics ?? new Set<string>();
	const topicsString = topics?.size
		? Array.from(topics)
				.map((t) => `<topic>${t}</topic>`)
				.join('\n') + '\n'
		: '';

	context = context.trim();
	context = context.length > 0 ? `<context>${context}</context>\n` : '';
	query = `<query>${query.trim()}</query>`;

	const prompt = {
		role: 'user',
		content: [
			{
				type: 'text',
				text: `${topicsString}${context}${query}`
			}
		]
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
	context: string,
	query: string,
	topics: Set<string>
) {
	let response = await runClaimExtraction(ctx, session, context, query, topics);

	// Add new topics to the topic set
	const { topics: updatedTopics, new: newTopics } = collectTopics(response, topics);

	// If new topics were found, re-run the extraction to find statements under the new topics
	if (newTopics.size > 0) {
		response = await runClaimExtraction(ctx, session, context, query, updatedTopics);
	}

	// Extract statements from the response
	return collectStatements(response);
}

export const run = internalAction({
	args: {
		user: v.string(),
		session: v.id('sessions'),
		context: v.string(),
		query: v.string()
	},
	handler: async (ctx, { user, session, context, query }): Promise<Array<Doc<'statements'>>> => {
		const topics = await ctx.runQuery(internal.statement.extract.listTopics, { user, session });
		const topicSet = new Set(topics);

		const statements = await extractClaimsFromText(ctx, session, context, query, topicSet);

		const docs = [];
		for (const stmt of statements) {
			console.log('Extracted statement:', stmt);
			const doc = await ctx.runAction(internal.statement.create, {
				user,
				session,
				...stmt
			});
			if (doc) {
				docs.push(doc);
			}
		}

		return docs;
	}
});

export const listTopics = internalQuery({
	args: { user: v.string(), session: v.id('sessions') },
	handler: async (ctx, { user, session }): Promise<string[]> => {
		const statements = await ctx.runQuery(internal.statement.list, { user, session });
		const topicSet = new Set(statements.map((s) => s.topic));
		return Array.from(topicSet);
	}
});
