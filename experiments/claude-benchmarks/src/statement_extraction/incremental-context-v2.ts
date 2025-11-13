import { type ModelMessage } from "ai";
import { z } from "zod";

import { iterCaptions } from "../data";
import { AnthropicUsageAccumulator, inspect } from "../util";
import { extractStatementsArray } from "./llm";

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
  statement: z
    .string()
    .describe("verifiable/falsifiable claim")
    .describe("list of extracted statements"),
});

interface Context {
  transcript: string;
  statements: z.infer<typeof schema>[];
}

class IncrementalContextThread {
  context: Context[] = [];
  transcript: string = "";

  /* Add a caption to the messages */
  addCaption(caption: string) {
    this.transcript += " " + caption.trim();
  }

  /* Add a response to the messages */
  addResponse(response: z.infer<typeof schema>[]) {
    if (response.length > 0) {
      this.context.push({
        transcript: this.transcript.trim(),
        statements: response,
      });
      this.transcript = "";
    }
  }

  /* Remove leading messages to fit within token limit */
  trimToTokenLimit(tokenLimit: number) {
    let total = 0;
    for (let i = this.context.length - 1; i >= 0; i--) {
      total += this.context[i].transcript.length;

      if (total > tokenLimit) {
        this.context = this.context.slice(i);
        break;
      }
    }
  }

  concatContexts(): ModelMessage[] {
    if (this.context.length === 0) {
      return [];
    }

    let combinedTranscript = "";
    let combinedStatements: z.infer<typeof schema>[] = [];
    for (const ctx of this.context) {
      combinedTranscript += " " + ctx.transcript.trim();
      combinedStatements = combinedStatements.concat(ctx.statements);
    }

    return [
      { role: "user", content: combinedTranscript.trim() },
      { role: "assistant", content: JSON.stringify(combinedStatements) },
    ];
  }

  prompt(maxLength?: number): ModelMessage[] {
    if (maxLength) {
      this.trimToTokenLimit(maxLength);
    }

    const context = this.concatContexts();

    const transcript: ModelMessage = {
      role: "user",
      content: this.transcript.trim(),
    };

    return [...context, transcript];
  }
}

function* chunkCaptions(
  captions: Iterable<{ text: string }>,
  minLength: number,
) {
  let buffer = "";
  for (const caption of captions) {
    buffer += " " + caption.text.trim();
    if (buffer.length >= minLength) {
      yield buffer.trim();
      buffer = "";
    }
  }
  if (buffer.length > 0) {
    yield buffer.trim();
  }
}

async function main() {
  const thread = new IncrementalContextThread();
  const allStatements: string[] = [];
  const usages = new AnthropicUsageAccumulator();

  const captionSource = chunkCaptions(iterCaptions("data/lina-khan.json"), 200);
  for (const caption of captionSource) {
    console.log("Processing caption:", caption);
    thread.addCaption(caption);

    inspect("Current prompt messages:", thread.prompt(1024));

    const response = await extractStatementsArray(
      system,
      schema,
      thread.prompt(),
    );
    const statements = response.object;

    thread.addResponse(statements);

    if (statements.length > 0) {
      for (const { statement } of statements) {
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
  console.log("Extracted statements:");
  console.log(allStatements.join("\n"));
}

await main();
