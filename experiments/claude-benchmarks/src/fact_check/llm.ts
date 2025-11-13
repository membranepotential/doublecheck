import { anthropic } from "@ai-sdk/anthropic";
import {
  generateText,
  hasToolCall,
  InferToolInput,
  tool,
  type ModelMessage,
} from "ai";
import { z } from "zod";

const system = `
You are a fact checker.
You search the web for diverse sources to confirm or refute a given statement.

For each source, write a short concise summary in less than 100 words.
Select a diverse selection of the most relevant sources.

Write a general concise conclusion in less than 100 words.
The conclusion should omit the overall fact checking result given in the 'factual' field.
The conclusion should explain how the sources lead to the fact checking result.
Do not use citations.

Call the output tool with the result.
`.trim();

const outputTool = tool({
  name: "output",
  description: "Output the final answer of the fact checking.",
  inputSchema: z.object({
    factual: z
      .enum(["confirmed", "refuted", "uncertain"])
      .describe("fact checking result"),
    conclusion: z
      .string()
      .describe("general conclusion of the fact checking process"),
    sources: z.array(
      z
        .object({
          title: z.string().describe("title of the source"),
          url: z.string().describe("url of the source"),
          summary: z
            .string()
            .describe("summary of the content related to the statement"),
          corroboration: z
            .enum(["confirms", "refutes", "uncertain"])
            .describe(
              "if the source confirms or refutes the statement or is uncertain if conflicting",
            ),
        })
        .describe(
          "summarized web search result source that confirms, refutes the statement, or is uncertain",
        ),
    ),
  }),
});

const webSearchTool = anthropic.tools.webSearch_20250305({
  maxUses: 5,
});

export function getFactCheckResult(
  response: Awaited<ReturnType<typeof factCheck>>,
) {
  const output = response.content[response.content.length - 1];

  if (output.type !== "tool-call") {
    throw new Error("Unexpected output type");
  }
  if (output.toolName !== "output") {
    throw new Error("Unexpected tool name");
  }

  return output.input as InferToolInput<typeof outputTool>;
}

export async function factCheck(prompt: string | ModelMessage[]) {
  return await generateText({
    model: anthropic("claude-sonnet-4-5"),
    system,
    prompt,
    tools: { output: outputTool, web_search: webSearchTool },
    stopWhen: hasToolCall("output"),
  });
}
