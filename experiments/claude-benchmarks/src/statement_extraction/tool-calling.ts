import { anthropic } from "@ai-sdk/anthropic";
import {
  Experimental_Agent as Agent,
  stepCountIs,
  tool,
  type ModelMessage,
} from "ai";
import { z } from "zod";

import { iterCaptions } from "../data";
import { AnthropicUsageAccumulator, inspect } from "../util";

const system = `
You extract statements from a transcript.
A statement is a single claim/fact, which must be verifiable/falsifiable using a collection of documents.  
A statement is a full sentence.
Extract statements only from complete sentences.
If the latest text do not yet contain any statements, return an empty list.
Do not extract duplicate statements.
Resolve pronouns until each statement is independent from the context.
`.trim();

interface StatementSet {
  statement: string;
  children?: StatementSet[];
}

interface StatementTopic {
  topic: string;
  children: StatementSet[];
}

interface Statements {
  topics: StatementTopic[];
}

let currentTopic: string | null = null;
const statements: Statements = { topics: [] };

const topicTool = tool({
  name: "topic",
  description: "Extract the main topics from the given text.",
  inputSchema: z.object({
    topic: z.string().describe("topic of the text, in a few words"),
  }),
  execute: async (input) => {
    currentTopic = input.topic;
    statements.topics.find((t) => t.topic === currentTopic) ??
      statements.topics.push({ topic: currentTopic, children: [] });
    return statements;
  },
});

const statementTool = tool({
  name: "statement",
  description: "Extract verifiable/falsifiable statements from the given text.",
  inputSchema: z.object({
    statement: z.string().describe("verifiable/falsifiable claim"),
  }),
  execute: async (input) => {
    if (currentTopic === null) {
      throw new Error("No current topic set.");
    }

    const topic = statements.topics.find((t) => t.topic === currentTopic);
    if (!topic) {
      throw new Error(`Topic not found: ${currentTopic}`);
    }

    topic.children.push({ statement: input.statement });

    return statements;
  },
});

const consolidateTool = tool({
  name: "consolidate",
  description:
    "Group statements to capture the intended claims of the given text more accurately",
  inputSchema: z.object({
    consolidated: z
      .string()
      .describe("consolidated verifiable/falsifiable claim"),
    children: z
      .array(z.string().describe("original extracted claim"))
      .describe("list of original extracted claims that were consolidated"),
  }),
  execute: async (input) => {
    if (currentTopic === null) {
      throw new Error("No current topic set.");
    }

    const topic = statements.topics.find((t) => t.topic === currentTopic);
    if (!topic) {
      throw new Error(`Topic not found: ${currentTopic}`);
    }

    // Remove component statements
    topic.children = topic.children.filter(
      (s) => !input.children.includes(s.statement),
    );

    // Add consolidated statement
    topic.children.push({
      statement: input.consolidated,
      children: input.children.map((c) => ({ statement: c })),
    });

    return statements;
  },
});

async function main() {
  const agent = new Agent({
    model: anthropic("claude-haiku-4-5"),
    system,
    tools: {
      topic: topicTool,
      statement: statementTool,
      consolidate: consolidateTool,
    },
    stopWhen: stepCountIs(5),
    prepareStep: () => {
      if (currentTopic === null) {
        return { activeTools: ["topic", "statement"] };
      }
      return {};
    },
  });

  const messages: ModelMessage[] = [];
  const allStatements: string[] = [];
  const usages = new AnthropicUsageAccumulator();

  for (const caption of iterCaptions("data/lina-khan.json")) {
    console.log("Processing caption:", caption.text);

    messages.push({
      role: "user",
      content: [{ type: "text", text: caption.text }],
    });
    const response = await agent.generate({ messages });

    messages.push(...response.response.messages);

    inspect("current statements:", statements);

    usages.addResponse(response);
    console.log("\n");
  }

  console.log("\n\nSummary:");
  inspect("Total usage:", usages.usage);
  console.log("Extracted statements:");
  console.log(allStatements.join("\n"));
}

await main();
