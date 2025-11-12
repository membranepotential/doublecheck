import { anthropic } from "@ai-sdk/anthropic";
import type { Usage } from "@anthropic-ai/sdk/resources/messages";
import { generateObject } from "ai";
import * as util from "util";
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

The context is in <context> tags.
Do not extract statements from the context.
If the context contains relevant information for understanding pronouns, use it to resolve them.

The transcript is in <transcript> tags.
Extract statements only from the transcript.
`.trim();

const schema = z.object({
  statements: z
    .array(z.string().describe("verifiable/falsifiable claim"))
    .describe("list of extracted statements"),
});

class FullContextThread {
  context: string = "";
  captions: string = "";

  /* Add a caption to the current captions buffer */
  addCaption(caption: string) {
    this.captions += " " + caption.trim();
  }

  /* When statement is found, add the current captions to context and clear captions */
  commitCaptions() {
    this.context += " " + this.captions.trim();
    this.captions = "";
  }

  prompt() {
    return (
      `<context>${this.context.trim()}</context>\n` +
      `<transcript>${this.captions.trim()}</transcript>`
    );
  }
}

async function main() {
  const thread = new FullContextThread();
  const allStatements: string[] = [];
  const usages = new AnthropicUsageAccumulator();

  for (const caption of iterCaptions("data/lina-khan.json")) {
    console.log("Processing caption:", caption.text);
    thread.addCaption(caption.text);

    const response = await extractStatements(system, schema, thread.prompt());

    const statements = response.object.statements;

    if (statements.length > 0) {
      thread.commitCaptions();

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
