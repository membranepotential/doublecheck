import { create, ConverterType } from '@alexanderolsen/libsamplerate-js';

class ResampleProcessor extends AudioWorkletProcessor {
	resampler = null;
	isInitialized = false;

	// Frame buffering for 100ms frames
	frameBufferMs = 100;
	inputBuffer = [];
	outputSampleRate = 16000;
	samplesPerFrame = 0; // Will be calculated after init

	constructor(options) {
		super(options);
		this.init();
	}

	async init() {
		try {
			let nChannels = 1; // Output mono
			let inputSampleRate = globalThis.sampleRate;

			// console.log(
			// 	`Input Sample Rate: ${inputSampleRate}, Output Sample Rate: ${this.outputSampleRate}`
			// );

			this.resampler = await create(nChannels, inputSampleRate, this.outputSampleRate, {
				converterType: ConverterType.SRC_LINEAR
			});

			// Calculate samples needed for 100ms frames at output sample rate
			this.samplesPerFrame = Math.floor((this.outputSampleRate * this.frameBufferMs) / 1000);

			this.isInitialized = true;
		} catch (error) {
			console.error('Failed to initialize resampler:', error);
		}
	}

	// Convert stereo/multi-channel to mono by averaging channels
	convertToMono(input) {
		if (input.length === 0) return new Float32Array(0);
		if (input.length === 1) return input[0];

		const sampleLength = input[0].length;
		const monoOutput = new Float32Array(sampleLength);

		for (let i = 0; i < sampleLength; i++) {
			let sum = 0;
			for (let channel = 0; channel < input.length; channel++) {
				sum += input[channel][i] || 0;
			}
			monoOutput[i] = sum / input.length;
		}

		return monoOutput;
	}

	// Process buffered frames and emit when we have 100ms worth
	processFrameBuffer() {
		if (this.inputBuffer.length === 0 || !this.isInitialized || !this.resampler) {
			return;
		}

		// Combine all buffered samples into one array
		let totalLength = 0;
		for (const buffer of this.inputBuffer) {
			totalLength += buffer.length;
		}

		const combinedBuffer = new Float32Array(totalLength);
		let offset = 0;
		for (const buffer of this.inputBuffer) {
			combinedBuffer.set(buffer, offset);
			offset += buffer.length;
		}

		try {
			// Resample the combined buffer
			const resampled = this.resampler.full(combinedBuffer);

			// Check if we have enough samples for a frame
			if (resampled.length >= this.samplesPerFrame) {
				// Extract exact frame size
				const frameData = resampled.slice(0, this.samplesPerFrame);

				// Convert to 16-bit PCM
				const pcm16 = new Int16Array(frameData.length);
				for (let i = 0; i < frameData.length; i++) {
					const sample = Math.max(-1, Math.min(1, frameData[i]));
					pcm16[i] = Math.round(sample * 32767);
				}

				// Send the frame
				this.port.postMessage(pcm16.buffer);

				// Clear the input buffer after successful frame processing
				this.inputBuffer = [];

				// If there are leftover resampled samples, we could buffer them
				// but for simplicity, we'll discard them to maintain exact frame timing
			}
		} catch (error) {
			console.error('Frame processing error:', error);
			this.inputBuffer = []; // Clear buffer on error
		}
	}

	process(inputs, outputs, parameters) {
		// Skip processing if no input or resampler not ready
		if (!inputs[0] || inputs[0].length === 0 || !this.isInitialized || !this.resampler) {
			return true;
		}

		// Convert input to mono
		const monoInput = this.convertToMono(inputs[0]);

		if (monoInput.length === 0) {
			return true;
		}

		// Add mono input to buffer
		this.inputBuffer.push(new Float32Array(monoInput));

		// Process buffer to check if we can emit a frame
		this.processFrameBuffer();

		return true;
	}
}

registerProcessor('resample-processor', ResampleProcessor);
