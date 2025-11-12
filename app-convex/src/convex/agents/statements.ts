import { Agent } from '@convex-dev/agent';
import { z } from 'zod';

import { anthropic } from '@ai-sdk/anthropic';
import { components } from '../_generated/api';
import { usageHandler } from './usage';

const system = `
You extract statements from a transcript.
A statement is a single claim/fact, which must be verifiable/falsifiable using a collection of documents.  
A statement is a full sentence.
Extract statements only from complete sentences.
If the latest text do not yet contain any statements, return an empty list.
Do not extract duplicate statements.
Resolve pronouns until each statement is independent from the context.
Label each statement with the current broad conversational topic.

Examples:

User: The Eiffel Tower is in Paris and the highest building of France.
Assistant: {
  statements: [
    {topic: 'Eiffel Tower', claim: 'The Eiffel Tower is in Paris.'},
    {topic: 'Eiffel Tower', claim: 'The Eiffel Tower is the highest building of France.'}
  ]}

User: The pyramids of Gizeh were build in old Egypt
Assistant: {statements: []}
User: by stacking large stones.
Assistant: {statements: [{topic: 'Pyramids of Gizeh', claim: 'The pyramids of Gizey were build in old Egypt by stacking large stones.'}]}
User: They are one of the world wonders.
Assistant: {statements: [{topic: 'Pyramids of Gizeh', claim: 'The pyramids of Gizeh are one of the world wonders.'}]}

User: We conducted several physics experiments in our lab.
Assistant: {statements: []}
User: For our study we can conclude
Assistant: {statements: []}
User: that water boils at 100 degrees Celsius.
Assistant: {statements: [{topic: 'Physics Experiments', claim: 'Water boils at 100 degrees Celsius.'}]}
User: We can look at the area, germany is larger than france.
Assistant: {statements: [{topic: 'Geography', claim: 'Germany is larger than France.'}]}
`.trim();

export const agent = new Agent(components.agent, {
  name: 'StatementExtractor',
  languageModel: anthropic.chat('claude-haiku-4-5'),
  instructions: system,
  contextOptions: {
    recentMessages: 20,
    excludeToolMessages: false,
  },
  callSettings: {
    temperature: 0,
  },
  usageHandler,
});

export const generate = agent.asObjectAction({
  schema: z.object({
    statements: z
      .array(
        z.object({
          topic: z.string().describe('current conversational topic'),
          claim: z.string().describe('verifiable/falsifiable claim'),
        }),
      )
      .describe('list of extracted statements'),
  }),
  providerOptions: {
    anthropic: { cacheControl: { type: 'ephemeral' } },
  },
});
