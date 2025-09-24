import { Anthropic } from '@anthropic-ai/sdk';

let _anthropicClient: Anthropic | null = null;

export function initAnthropicClient(apiKey: string) {
	if (_anthropicClient) {
		console.warn('Anthropic client is already initialized');
		_anthropicClient = null;
	}
	_anthropicClient = new Anthropic({ apiKey });
}

export function getAnthropicClient(apiKey: string) {
	if (!_anthropicClient) {
		_anthropicClient = new Anthropic({ apiKey: apiKey || process.env.ANTHROPIC_API_KEY || '' });
	}
	return _anthropicClient;
}
