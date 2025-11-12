import type { Usage } from "@anthropic-ai/sdk/resources/messages";
import { type ModelMessage } from "ai";
import { z } from "zod";

import { iterCaptions } from "./data";
import { extractStatements, inspect, AnthropicUsageAccumulator } from "./util";

const system = `
You extract statements from a transcript.
A statement is a single claim/fact, which must be verifiable/falsifiable using a collection of documents.  
A statement is a full sentence.
Extract statements only from complete sentences.
If the latest text do not yet contain any statements, return an empty list.
Do not extract duplicate statements.
Resolve pronouns until each statement is independent from the context.
`.trim();

const schema = z.object({
  statements: z
    .array(z.string().describe("verifiable/falsifiable claim"))
    .describe("list of extracted statements"),
});

class IncrementalContextThread {
  messages: ModelMessage[] = [];

  /* Add a caption to the messages */
  addCaption(caption: string) {
    this.messages.push({
      role: "user",
      content: [{ type: "text", text: caption.trim() }],
    });
  }

  /* Add a response to the messages */
  addResponse(response: z.infer<typeof schema>) {
    this.messages.push({
      role: "assistant",
      content: [{ type: "text", text: JSON.stringify(response) }],
    });
  }

  prompt() {
    return this.messages;
  }
}

async function main() {
  const thread = new IncrementalContextThread();
  const allStatements: string[] = [];
  const usages = new AnthropicUsageAccumulator();

  for (const caption of iterCaptions("data/lina-khan.json")) {
    console.log("Processing caption:", caption.text);
    thread.addCaption(caption.text);

    const response = await extractStatements(system, schema, thread.prompt());

    const statements = response.object.statements;

    thread.addResponse(response.object);

    if (statements.length > 0) {
      for (const statement of statements) {
        console.log("Extracted statement:", statement);
        allStatements.push(statement);
      }
    } else {
      console.log("No statements extracted.");
    }

    usages.addResponse(response);
    console.log("\n");
  }

  console.log("\n\nSummary:");
  inspect("Total usage:", usages.usage);
  console.log("Extracted statements:\n", allStatements.join("\n"));
}

await main();
