import { create, ConverterType } from '@alexanderolsen/libsamplerate-js';

class ResampleProcessor extends AudioWorkletProcessor {
	resampler = null;
	isInitialized = false;

	constructor(options) {
		super(options);
		this.init();
	}

	async init() {
		try {
			let nChannels = 1; // Output mono
			let inputSampleRate = globalThis.sampleRate;
			let outputSampleRate = 16000;

			this.resampler = await create(nChannels, inputSampleRate, outputSampleRate, {
				converterType: ConverterType.SRC_SINC_MEDIUM_QUALITY
			});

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

		try {
			// Resample the mono input
			const resampled = this.resampler.full(monoInput);

			// Convert float32 to 16-bit PCM
			const pcm16 = new Int16Array(resampled.length);
			for (let i = 0; i < resampled.length; i++) {
				// Clamp to [-1, 1] and convert to 16-bit integer
				const sample = Math.max(-1, Math.min(1, resampled[i]));
				pcm16[i] = Math.round(sample * 32767);
			}

			// console.log(`Resampled ${monoInput.length} samples to ${resampled.length} samples`);
			this.port.postMessage(pcm16.buffer);
		} catch (error) {
			console.error('Resampling error:', error);
		}

		return true;
	}
}

registerProcessor('resample-processor', ResampleProcessor);
