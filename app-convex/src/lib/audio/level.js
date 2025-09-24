class LevelProcessor extends AudioWorkletProcessor {
	constructor() {
		super();

		// Configuration
		this.intervalMs = 200;
		this.sampleRate = 44100; // Will be updated in process()

		// Accumulation state
		this.accumulator = 0;
		this.sampleCount = 0;
		this.lastEmitTime = 0;

		// Listen for configuration messages
		this.port.onmessage = (event) => {
			const { type, intervalMs } = event.data;
			if (type === 'setInterval' && typeof intervalMs === 'number') {
				this.intervalMs = Math.max(10, Math.min(1000, intervalMs)); // Clamp between 10ms-1000ms
			}
		};
	}

	process(inputs, outputs, parameters) {
		const input = inputs[0];

		// Handle case where there's no input
		if (!input || !input[0] || input[0].length === 0) {
			return true;
		}

		// Update sample rate from the actual context
		if (this.sampleRate !== sampleRate) {
			this.sampleRate = sampleRate;
		}

		const inputChannel = input[0]; // Use first channel
		const bufferLength = inputChannel.length;

		// Calculate RMS (Root Mean Square) for this buffer
		let sum = 0;
		for (let i = 0; i < bufferLength; i++) {
			const sample = inputChannel[i];
			sum += sample * sample;
		}

		// Accumulate the RMS values
		const rms = Math.sqrt(sum / bufferLength);
		this.accumulator += rms;
		this.sampleCount += 1;

		// Check if it's time to emit
		const currentTime = (currentFrame / this.sampleRate) * 1000; // Convert to milliseconds

		if (currentTime - this.lastEmitTime >= this.intervalMs) {
			// Calculate average level over the accumulation period
			const averageLevel = this.sampleCount > 0 ? this.accumulator / this.sampleCount : 0;

			// Convert to a more useful range (0-1) with some scaling
			// Apply logarithmic scaling to better represent perceived loudness
			const scaledLevel = Math.min(1, averageLevel * 10);
			const logLevel = scaledLevel > 0 ? Math.log10(scaledLevel * 9 + 1) : 0;

			// Send the level back to the main thread
			this.port.postMessage({
				type: 'level',
				value: logLevel,
				timestamp: currentTime,
				rawRms: averageLevel
			});

			// Reset accumulator
			this.accumulator = 0;
			this.sampleCount = 0;
			this.lastEmitTime = currentTime;
		}

		// Copy input to output (passthrough)
		const output = outputs[0];
		if (output && output[0]) {
			output[0].set(inputChannel);
		}

		return true;
	}
}

registerProcessor('level-processor', LevelProcessor);
