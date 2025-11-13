import { anthropic } from "@ai-sdk/anthropic";
import { generateObject, type ModelMessage } from "ai";
import { z } from "zod";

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
