import { anthropic } from '@ai-sdk/anthropic';
import {
  Experimental_Agent as Agent,
  stepCountIs,
  type StopCondition,
  tool,
} from 'ai';
import { v } from 'convex/values';
import { createFunctionHandle } from 'convex/server';
import { z } from 'zod';

import { components, internal } from '../_generated/api';
import type { Id } from '../_generated/dataModel';
import {
  internalAction,
  internalMutation,
  type MutationCtx,
} from '../_generated/server';
import { scheduleFactCheck } from './check';
import { usage } from './generate';

const statementContentSchema = z.object({
  claim: z.string().describe('verifiable/falsifiable claim'),
  topic: z.string().describe('broad conversational topic'),
});

const vStatementContentSchema = v.object({
  claim: v.string(),
  topic: v.string(),
});

const system = `
You edit and organise a growing set of statements for fact checking.

Your objective is to ensure that each statement is
- clear
- precise
- self-contained,
- faithful to the intention of the original speaker
- disjunct from other statements
- easy to verify or falsify using external documents

You call tools to edit, merge or split statements as needed to achieve this objective.

You also select the top central statements, i.e. assign the "top" label to statements.
Central statements capture the main claims made by the speaker,
are most relevant to the overall topic of the conversation,
and should be prioritised for fact checking.
After a statement is labelled as "top" it cannot be further edited or changed.
Labelling a statement as "top" immediately starts the fact checking process for this statement.

IMPORTANT: After making changes, use the listStatements tool to inspect the current set of statements
and identify further improvements. Use listStatements regularly throughout your workflow to track your progress.

When there are no more improvements to be made, output DONE.
`.trim();

// Helper to validate statement is not top
async function getWritableStatement(
  ctx: MutationCtx,
  statementId: Id<'statements'>,
) {
  const statement = await ctx.db.get(statementId);
  if (!statement) {
    throw new Error(`Statement ${statementId} not found`);
  }

  if (statement.top) {
    throw new Error(
      `Statement ${statementId} is marked as top and cannot be modified`,
    );
  }

  return statement;
}

// Mutation: Split a statement into two separate statements
export const splitStatement = internalMutation({
  args: {
    statementId: v.id('statements'),
    split: v.array(vStatementContentSchema),
  },
  handler: async (ctx, { statementId, split }) => {
    const existing = await getWritableStatement(ctx, statementId);

    await ctx.db.delete(statementId);

    for (const stmt of split) {
      await ctx.db.insert('statements', {
        session: existing.session,
        claim: stmt.claim,
        topic: stmt.topic,
        before: existing.before,
      });
    }
  },
});

// Mutation: Merge two statements into one
export const mergeStatements = internalMutation({
  args: {
    inputIds: v.array(v.id('statements')),
    merged: vStatementContentSchema,
  },
  handler: async (ctx, { inputIds, merged }) => {
    const [stmt1, stmt2] = await Promise.all(
      inputIds.map((id) => getWritableStatement(ctx, id)),
    );

    await Promise.all(inputIds.map((id) => ctx.db.delete(id)));

    await ctx.db.insert('statements', {
      session: stmt1.session,
      claim: merged.claim,
      topic: merged.topic,
      before: Math.max(stmt1.before ?? 0, stmt2.before ?? 0),
    });
  },
});

// Mutation: Rewrite a statement
export const rewriteStatement = internalMutation({
  args: {
    statementId: v.id('statements'),
    rewritten: vStatementContentSchema,
  },

  handler: async (ctx, { statementId, rewritten }) => {
    await getWritableStatement(ctx, statementId); // Validate statement
    await ctx.db.patch(statementId, rewritten);
  },
});

// Mutation: Remove a statement
export const removeStatement = internalMutation({
  args: { statementId: v.id('statements') },
  handler: async (ctx, { statementId }) => {
    await getWritableStatement(ctx, statementId); // Validate statement
    await ctx.db.delete(statementId);
  },
});

// Mutation: Promote a statement to "top"
export const promoteTopStatement = internalMutation({
  args: { statementId: v.id('statements') },
  handler: async (ctx, { statementId }) => {
    await ctx.db.patch(statementId, { top: true });

    // Schedule fact check immediately
    await scheduleFactCheck(ctx, statementId);
  },
});

export const generate = internalAction({
  args: { session: v.id('sessions') },
  handler: async (ctx, args) => {
    // Define tools with execute handlers that call mutations
    const splitTool = tool({
      description: 'Split a statement into two separate statements.',
      inputSchema: z.object({
        statementId: z.string().describe('Statement ID'),
        split: z.array(statementContentSchema).min(2).max(2),
      }),
      execute: async ({ statementId, split }) => {
        await ctx.runMutation(
          internal.agents.statementEnhancer.splitStatement,
          {
            statementId: statementId as Id<'statements'>,
            split,
          },
        );
        return 'Statement split successfully';
      },
    });

    const mergeTool = tool({
      description: 'Construct a statement that combines two statements.',
      inputSchema: z.object({
        inputs: z.array(z.string().describe('Statement ID')).min(2).max(2),
        merged: statementContentSchema,
      }),
      execute: async ({ inputs, merged }) => {
        await ctx.runMutation(
          internal.agents.statementEnhancer.mergeStatements,
          {
            inputIds: inputs as Id<'statements'>[],
            merged,
          },
        );
        return 'Statements merged successfully';
      },
    });

    const rewriteTool = tool({
      description: 'Rewrite a statement to be more clear and precise',
      inputSchema: z.object({
        statementId: z.string().describe('Statement ID'),
        rewritten: statementContentSchema,
      }),
      execute: async ({ statementId, rewritten }) => {
        await ctx.runMutation(
          internal.agents.statementEnhancer.rewriteStatement,
          {
            statementId: statementId as Id<'statements'>,
            rewritten,
          },
        );
        return 'Statement rewritten successfully';
      },
    });

    const removeTool = tool({
      description: 'Remove a statement that is not suitable for fact checking.',
      inputSchema: z.object({
        statementId: z.string().describe('Statement ID'),
      }),
      execute: async ({ statementId }) => {
        await ctx.runMutation(
          internal.agents.statementEnhancer.removeStatement,
          {
            statementId: statementId as Id<'statements'>,
          },
        );
        return 'Statement removed successfully';
      },
    });

    const promoteTopTool = tool({
      description:
        'Label a statement as "top" to mark it as highly relevant and interesting and prioritize it for fact checking.',
      inputSchema: z.object({
        statementId: z.string().describe('Statement ID'),
      }),
      execute: async ({ statementId }) => {
        await ctx.runMutation(
          internal.agents.statementEnhancer.promoteTopStatement,
          { statementId: statementId as Id<'statements'> },
        );
        return 'Statement promoted to top successfully';
      },
    });

    const listStatementsTool = tool({
      description:
        'List all current statements for the session to inspect their state and identify improvements.',
      inputSchema: z.object({}),
      execute: async () => {
        return await ctx.runQuery(internal.statement.list, {
          session: args.session,
        });
      },
    });

    const tools = {
      listStatements: listStatementsTool,
      splitStatement: splitTool,
      mergeStatements: mergeTool,
      rewriteStatement: rewriteTool,
      removeStatement: removeTool,
      promoteTopStatement: promoteTopTool,
    };

    const isDone: StopCondition<typeof tools> = ({ steps }) => {
      return steps.some((step) => step.text?.includes('DONE')) ?? false;
    };

    // Create agent with tools
    const modelId = 'claude-haiku-4-5';
    const agent = new Agent({
      model: anthropic(modelId),
      system,
      tools,
      temperature: 0,
      stopWhen: [stepCountIs(10), isDone],
      // onStepFinish: async (step) => {
      //   console.debug('Agent step finished:', step.content, step.toolCalls);
      // },
    });

    // Run the agent with initial prompt
    const response = await agent.generate({
      prompt: `Use the listStatements tool to inspect the current statements, then improve the statements`,
    });

    await usage(ctx, args.session, 'statementEnhancer', modelId, response);
  },
});

export async function scheduleEditing(
  ctx: MutationCtx,
  sessionId: Id<'sessions'>,
) {
  const session = await ctx.db.get(sessionId);

  if (!session) {
    throw new Error('Session not found');
  }

  await ctx.runMutation(components.synchronous.lib.schedule, {
    key: `statementEnhancer/${sessionId}`,
    func: await createFunctionHandle(
      internal.agents.statementEnhancer.generate,
    ),
    args: { session: sessionId },
  });
}
