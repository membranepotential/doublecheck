import { create, ConverterType } from '@alexanderolsen/libsamplerate-js';

class ResampleProcessor extends AudioWorkletProcessor {
	src = null;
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

			this.src = await create(nChannels, inputSampleRate, outputSampleRate, {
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
		if (!inputs[0] || inputs[0].length === 0 || !this.isInitialized || !this.src) {
			return true;
		}

		// Convert input to mono
		const monoInput = this.convertToMono(inputs[0]);

		if (monoInput.length === 0) {
			return true;
		}

		try {
			// Resample the mono input
			const resampled = this.src.full(monoInput);

			// console.log(`Resampled ${monoInput.length} samples to ${resampled.length} samples`);

			// Output the resampled mono audio
			if (outputs[0] && outputs[0][0]) {
				const outputLength = Math.min(resampled.length, outputs[0][0].length);

				// Fill the first output channel with resampled data
				for (let i = 0; i < outputLength; i++) {
					outputs[0][0][i] = resampled[i];
				}

				// If there are additional output channels, copy the mono signal to them
				// or set them to zero for true mono output
				for (let channel = 1; channel < outputs[0].length; channel++) {
					for (let i = 0; i < outputLength; i++) {
						outputs[0][channel][i] = 0; // True mono - other channels silent
						// Alternative: outputs[0][channel][i] = resampled[i]; // Duplicate mono to all channels
					}
				}
			}
		} catch (error) {
			console.error('Resampling error:', error);
		}

		return true;
	}
}

registerProcessor('resample-processor', ResampleProcessor);
