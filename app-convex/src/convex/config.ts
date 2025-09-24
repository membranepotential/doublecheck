import { Infer, v } from 'convex/values';

export const transcriptionConfigSchema = v.object({
	endpointing: v.number(),
	maximumDurationWithoutEndpointing: v.number(),
	audioEnhancer: v.boolean(),
	speechThreshold: v.number(),
	chapterization: v.boolean()
});

export type TranscriptionConfig = Infer<typeof transcriptionConfigSchema>;

export const anthropicConfigSchema = v.object({
	model: v.string(),
	maxTokens: v.number(),
	temperature: v.number(),
	enableThinking: v.optional(v.boolean()),
	thinkingBudgetTokens: v.optional(v.number())
});

export type AnthropicConfig = Infer<typeof anthropicConfigSchema>;

export const configSchema = v.object({
	anthropicApiKey: v.string(),
	gladiaApiKey: v.string(),
	transcription: transcriptionConfigSchema,
	statementExtraction: anthropicConfigSchema,
	factChecking: anthropicConfigSchema
});

export type Config = Infer<typeof configSchema>;
