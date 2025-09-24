// Configuration state
export let config = $state({
	apiKeys: {
		gladiaApiKey: '',
		anthropicApiKey: ''
	},
	gladia: {
		endpointing: 0.05,
		maximumDurationWithoutEndpointing: 5,
		audioEnhancer: false,
		speechThreshold: 0.8,
		encoding: 'wav/pcm',
		sampleRate: 16000,
		bitDepth: 16,
		channels: 1,
		receivePartialTranscripts: false,
		receiveFinalTranscripts: true,
		receiveRealtimeProcessingEvents: true,
		receiveAcknowledgments: false,
		audioToLlm: false,
		audioToLlmPrompts: ['Extract the key points from the transcription'],
		chapterization: false,
		sentences: false,
		punctuationEnhanced: false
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
