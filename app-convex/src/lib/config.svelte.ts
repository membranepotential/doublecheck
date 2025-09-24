import { type Config } from '../convex/config';

export let config = $state<Config>({
	gladiaApiKey: '',
	anthropicApiKey: '',
	transcription: {
		endpointing: 0.05,
		maximumDurationWithoutEndpointing: 5,
		audioEnhancer: false,
		speechThreshold: 0.8,
		chapterization: false
	},
	statementExtraction: {
		model: 'claude-sonnet-4-0',
		maxTokens: 8192,
		temperature: 0
	},
	factChecking: {
		model: 'claude-sonnet-4-20250514',
		maxTokens: 20000,
		temperature: 1,
		enableThinking: false,
		thinkingBudgetTokens: 16000
	}
});
