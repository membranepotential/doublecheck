import { type Infer, v } from 'convex/values';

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
	transcription: transcriptionConfigSchema,
	statementExtraction: anthropicConfigSchema,
	factChecking: anthropicConfigSchema
});

export type Config = Infer<typeof configSchema>;

export const defaultConfig: Config = {
	transcription: {
		endpointing: 0.05,
		maximumDurationWithoutEndpointing: 5,
		audioEnhancer: false,
		speechThreshold: 0.8,
		chapterization: false
	},
	statementExtraction: {
		model: 'claude-3-5-haiku-latest',
		maxTokens: 2048,
		temperature: 0
	},
	factChecking: {
		model: 'claude-sonnet-4-5-20250929',
		maxTokens: 16000,
		temperature: 1,
		enableThinking: false,
		thinkingBudgetTokens: 16000
	}
};
