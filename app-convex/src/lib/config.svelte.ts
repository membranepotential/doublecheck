import { type Config } from '../convex/config';
import { PUBLIC_GLADIA_API_KEY, PUBLIC_ANTHROPIC_API_KEY } from '$env/static/public';

export let config = $state<Config>({
	gladiaApiKey: PUBLIC_GLADIA_API_KEY || '',
	anthropicApiKey: PUBLIC_ANTHROPIC_API_KEY || '',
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
