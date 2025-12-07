const { create, ConverterType } = globalThis.LibSampleRate;

class ResampleProcessor extends AudioWorkletProcessor {
  resampler = null;
  isInitialized = false;

  frameBufferMs = 50;
  outputSampleRate = 16000;
  samplesPerFrame = Math.floor(
    (this.outputSampleRate * this.frameBufferMs) / 1000,
  );

  inputBuffer = [];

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

      this.resampler = await create(
        nChannels,
        inputSampleRate,
        this.outputSampleRate,
        {
          converterType: ConverterType.SRC_SINC_FASTEST,
        },
      );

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

  // Convert Float32Array to Int16Array
  floatTo16BitPCM(floatBuffer) {
    const int16Buffer = new Int16Array(floatBuffer.length);
    for (let i = 0; i < floatBuffer.length; i++) {
      const sample = Math.max(-1, Math.min(1, floatBuffer[i]));
      int16Buffer[i] = Math.round(sample * 32767);
    }
    return int16Buffer;
  }

  processFrameBuffer() {
    if (
      this.inputBuffer.length === 0 ||
      !this.isInitialized ||
      !this.resampler
    ) {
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

      // Emit resampled frames
      let i;
      for (i = 0; i < resampled.length / this.samplesPerFrame; i++) {
        const offset = i * this.samplesPerFrame;
        const frameData = resampled.slice(
          offset,
          offset + this.samplesPerFrame,
        );
        const pcm16 = this.floatTo16BitPCM(frameData);
        this.port.postMessage(pcm16.buffer);
      }

      // Emit leftover samples
      const frameData = resampled.slice(i * this.samplesPerFrame);
      const pcm16 = this.floatTo16BitPCM(frameData);
      this.port.postMessage(pcm16.buffer);

      // Clear input buffer
      this.inputBuffer = [];
    } catch (error) {
      console.error('Frame processing error:', error);
      this.inputBuffer = []; // Clear buffer on error
    }
  }

  process(inputs, _outputs, _parameters) {
    // Skip processing if no input or resampler not ready
    if (
      !inputs[0] ||
      inputs[0].length === 0 ||
      !this.isInitialized ||
      !this.resampler
    ) {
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
