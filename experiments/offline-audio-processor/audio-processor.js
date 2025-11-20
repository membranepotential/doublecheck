/**
 * AudioProcessor - Independent audio processing pipeline
 * Handles loading, resampling, and format conversion of audio files
 */
export default class AudioProcessor {
  constructor(options = {}) {
    this.targetSampleRate = options.targetSampleRate || 16000;
    this.targetChannels = options.targetChannels || 1; // mono
    this.outputFormat = options.outputFormat || "int16"; // int16 or float32
    this.processedBuffer = null;
    this.metadata = null;
  }

  /**
   * Load and process an audio file
   * @param {File|ArrayBuffer} input - Audio file or ArrayBuffer
   * @returns {Promise<Object>} - Processed audio data and metadata
   */
  async processAudio(input) {
    let arrayBuffer;

    // Handle File or ArrayBuffer input
    if (input instanceof File) {
      arrayBuffer = await input.arrayBuffer();
    } else if (input instanceof ArrayBuffer) {
      arrayBuffer = input;
    } else {
      throw new Error("Input must be a File or ArrayBuffer");
    }

    // Decode audio
    const audioContext = new AudioContext();
    const decodedData = await audioContext.decodeAudioData(arrayBuffer);

    const originalSampleRate = decodedData.sampleRate;
    const originalChannels = decodedData.numberOfChannels;
    const originalLength = decodedData.length;
    const originalDuration = decodedData.duration;

    // Resample and convert to target format
    const resampledBuffer = await this._resampleAudio(
      decodedData,
      this.targetSampleRate,
      this.targetChannels,
    );

    // Convert to target output format
    this.processedBuffer = await this._convertFormat(
      resampledBuffer,
      this.outputFormat,
    );

    // Store metadata
    this.metadata = {
      original: {
        sampleRate: originalSampleRate,
        channels: originalChannels,
        length: originalLength,
        duration: originalDuration,
      },
      processed: {
        sampleRate: this.targetSampleRate,
        channels: this.targetChannels,
        length: resampledBuffer.length,
        duration: resampledBuffer.duration,
        format: this.outputFormat,
        bytesPerSample: this.outputFormat === "int16" ? 2 : 4,
        totalBytes: this.processedBuffer.byteLength,
      },
    };

    return {
      buffer: this.processedBuffer,
      metadata: this.metadata,
    };
  }

  /**
   * Resample audio to target sample rate and channel count
   * @private
   */
  async _resampleAudio(audioBuffer, targetSampleRate, targetChannels) {
    const offlineContext = new OfflineAudioContext(
      targetChannels,
      Math.ceil(
        (audioBuffer.length * targetSampleRate) / audioBuffer.sampleRate,
      ),
      targetSampleRate,
    );

    const source = offlineContext.createBufferSource();
    source.buffer = audioBuffer;
    source.connect(offlineContext.destination);
    source.start(0);

    return await offlineContext.startRendering();
  }

  /**
   * Convert audio buffer to target format (int16 or float32)
   * @private
   */
  async _convertFormat(audioBuffer, format) {
    const channels = audioBuffer.numberOfChannels;
    const length = audioBuffer.length;

    if (format === "int16") {
      return this._toInt16(audioBuffer);
    } else if (format === "float32") {
      return this._toFloat32(audioBuffer);
    } else {
      throw new Error(`Unsupported format: ${format}`);
    }
  }

  /**
   * Convert to signed 16-bit little-endian PCM (s16le)
   * @private
   */
  _toInt16(audioBuffer) {
    const channels = audioBuffer.numberOfChannels;
    const length = audioBuffer.length;
    const totalSamples = length * channels;
    const int16Buffer = new Int16Array(totalSamples);

    // Get channel data
    const channelData = [];
    for (let i = 0; i < channels; i++) {
      channelData.push(audioBuffer.getChannelData(i));
    }

    // Interleave channels and convert to int16
    for (let i = 0; i < length; i++) {
      for (let channel = 0; channel < channels; channel++) {
        const floatSample = channelData[channel][i];
        // Clamp to [-1.0, 1.0] and convert to int16 range [-32768, 32767]
        const clamped = Math.max(-1, Math.min(1, floatSample));
        int16Buffer[i * channels + channel] =
          clamped < 0 ? clamped * 0x8000 : clamped * 0x7fff;
      }
    }

    return int16Buffer;
  }

  /**
   * Convert to Float32 PCM
   * @private
   */
  _toFloat32(audioBuffer) {
    const channels = audioBuffer.numberOfChannels;
    const length = audioBuffer.length;
    const totalSamples = length * channels;
    const float32Buffer = new Float32Array(totalSamples);

    // Get channel data
    const channelData = [];
    for (let i = 0; i < channels; i++) {
      channelData.push(audioBuffer.getChannelData(i));
    }

    // Interleave channels
    for (let i = 0; i < length; i++) {
      for (let channel = 0; channel < channels; channel++) {
        float32Buffer[i * channels + channel] = channelData[channel][i];
      }
    }

    return float32Buffer;
  }

  /**
   * Get the processed audio buffer
   */
  getBuffer() {
    return this.processedBuffer;
  }

  /**
   * Get metadata about the processed audio
   */
  getMetadata() {
    return this.metadata;
  }

  /**
   * Get frames of a specific size from the processed buffer
   * @param {number} frameSize - Size in bytes
   * @returns {Generator} - Yields TypedArray frames
   */
  *getFrames(frameSize) {
    if (!this.processedBuffer) {
      throw new Error("No audio data processed yet");
    }

    const bytesPerSample = this.outputFormat === "int16" ? 2 : 4;
    const samplesPerFrame = Math.floor(frameSize / bytesPerSample);
    const totalSamples = this.processedBuffer.length;

    for (let offset = 0; offset < totalSamples; offset += samplesPerFrame) {
      const end = Math.min(offset + samplesPerFrame, totalSamples);
      yield this.processedBuffer.slice(offset, end);
    }
  }

  /**
   * Create frames as an async generator for better control
   * @param {number} frameSize - Size in bytes
   * @returns {AsyncGenerator} - Yields TypedArray frames
   */
  async *getFramesAsync(frameSize) {
    for (const frame of this.getFrames(frameSize)) {
      yield frame;
      // Allow other async operations to run
      await new Promise((resolve) => setTimeout(resolve, 0));
    }
  }
}
