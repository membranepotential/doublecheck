import { Anthropic } from '@anthropic-ai/sdk';

let _anthropicClient: Anthropic | null = null;

export function getAnthropicClient() {
	if (!_anthropicClient) {
		if (!process.env.ANTHROPIC_API_KEY) {
			throw new Error('Missing ANTHROPIC_API_KEY environment variable');
		}
		_anthropicClient = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
	}
	return _anthropicClient;
}

const prices = {
	sonnet: {
		input: 3, // per 1M tokens
		cache_5m_write: 3.75,
		cache_1h_write: 6,
		cache: 0.3,
		output: 15
	},
	haiku: {
		input: 0.8,
		cache_5m_write: 1,
		cache_1h_write: 1.6,
		cache: 0.08,
		output: 4
	}
};
