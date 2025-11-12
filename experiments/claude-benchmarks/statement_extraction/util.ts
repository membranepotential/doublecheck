import { anthropic } from "@ai-sdk/anthropic";
import type { Usage } from "@anthropic-ai/sdk/resources/messages";
import { generateObject, type ModelMessage } from "ai";
import * as util from "util";

import { z } from "zod";

export function inspect(msg: string, object: any) {
  console.log(
    msg,
    util.inspect(object, { showHidden: false, depth: null, colors: true }),
  );
}

type GenerateObjectArgs<T extends z.ZodObject> = Omit<
  Parameters<typeof generateObject<T>>[0],
  "model" | "system" | "schema" | "prompt" | "messages" | "output"
>;

export async function extractStatements<T extends z.ZodObject>(
  system: string,
  schema: T,
  prompt: string | ModelMessage[],
  args?: GenerateObjectArgs<T>,
) {
  return await generateObject({
    model: anthropic("claude-haiku-4-5"),
    system,
    schema,
    prompt,
    output: "object",
    ...(args ?? {}),
  });
}

export async function extractStatementsArray<T extends z.ZodObject>(
  system: string,
  schema: T,
  prompt: string | ModelMessage[],
  args?: GenerateObjectArgs<T>,
) {
  return await generateObject({
    ...(args ?? {}),
    model: anthropic("claude-haiku-4-5"),
    temperature: 0,
    system,
    schema,
    prompt,
    output: "array",
  });
}

export class AnthropicUsageAccumulator {
  cumUsage: Usage = {
    input_tokens: 0,
    output_tokens: 0,
    cache_creation_input_tokens: 0,
    cache_read_input_tokens: 0,
    cache_creation: {
      ephemeral_5m_input_tokens: 0,
      ephemeral_1h_input_tokens: 0,
    },
    server_tool_use: {
      web_search_requests: 0,
    },
    service_tier: "standard",
  };

  get usage() {
    return this.cumUsage;
  }

  add(usageDelta: Usage) {
    this.cumUsage.input_tokens += usageDelta.input_tokens;
    this.cumUsage.output_tokens += usageDelta.output_tokens;
    this.cumUsage.cache_creation_input_tokens! +=
      usageDelta.cache_creation_input_tokens ?? 0;
    this.cumUsage.cache_read_input_tokens! +=
      usageDelta.cache_read_input_tokens ?? 0;
    this.cumUsage.cache_creation!.ephemeral_5m_input_tokens! +=
      usageDelta.cache_creation?.ephemeral_5m_input_tokens ?? 0;
    this.cumUsage.cache_creation!.ephemeral_1h_input_tokens! +=
      usageDelta.cache_creation?.ephemeral_1h_input_tokens ?? 0;
    this.cumUsage.server_tool_use!.web_search_requests! +=
      usageDelta.server_tool_use?.web_search_requests ?? 0;
  }

  addResponse(response: {
    providerMetadata?: { anthropic?: { usage?: Usage } };
  }) {
    const usage = response.providerMetadata?.anthropic?.usage;
    if (usage) {
      this.add(usage);
    }
  }
}
