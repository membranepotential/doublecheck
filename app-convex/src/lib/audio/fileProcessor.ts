/**
 * AudioFileProcessor - Process audio files for streaming
 * Adapted from experiments/offline-audio-processor
 * Handles loading, resampling, and format conversion for browser environment
 */

export interface AudioMetadata {
  original: {
    sampleRate: number;
    channels: number;
    length: number;
    duration: number;
  };
  processed: {
    sampleRate: number;
    channels: number;
    length: number;
    duration: number;
    format: 'int16' | 'float32';
    bytesPerSample: number;
    totalBytes: number;
  };
}

export interface ProcessedAudio {
  buffer: Int16Array | Float32Array;
  metadata: AudioMetadata;
}

export interface AudioProcessorOptions {
  targetSampleRate?: number;
  targetChannels?: number;
  outputFormat?: 'int16' | 'float32';
}

export class AudioFileProcessor {
  private targetSampleRate: number;
  private targetChannels: number;
  private outputFormat: 'int16' | 'float32';
  private processedBuffer: Int16Array | Float32Array | null = null;
  private metadata: AudioMetadata | null = null;

  constructor(options: AudioProcessorOptions = {}) {
    this.targetSampleRate = options.targetSampleRate ?? 16000;
    this.targetChannels = options.targetChannels ?? 1; // mono
    this.outputFormat = options.outputFormat ?? 'int16';
  }

  /**
   * Load and process an audio file
   */
  async processAudio(input: File | ArrayBuffer): Promise<ProcessedAudio> {
    let arrayBuffer: ArrayBuffer;

    // Handle File or ArrayBuffer input
    if (input instanceof File) {
      arrayBuffer = await input.arrayBuffer();
    } else if (input instanceof ArrayBuffer) {
      arrayBuffer = input;
    } else {
      throw new Error('Input must be a File or ArrayBuffer');
    }

    // Decode audio
    const audioContext = new AudioContext();
    const decodedData = await audioContext.decodeAudioData(arrayBuffer);

    const originalSampleRate = decodedData.sampleRate;
    const originalChannels = decodedData.numberOfChannels;
    const originalLength = decodedData.length;
    const originalDuration = decodedData.duration;

    // Resample and convert to target format
    const resampledBuffer = await this.resampleAudio(
      decodedData,
      this.targetSampleRate,
      this.targetChannels,
    );

    // Convert to target output format
    this.processedBuffer = this.convertFormat(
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
        bytesPerSample: this.outputFormat === 'int16' ? 2 : 4,
        totalBytes: this.processedBuffer.byteLength,
      },
    };

    await audioContext.close();

    return {
      buffer: this.processedBuffer,
      metadata: this.metadata,
    };
  }

  /**
   * Resample audio to target sample rate and channel count
   */
  private async resampleAudio(
    audioBuffer: AudioBuffer,
    targetSampleRate: number,
    targetChannels: number,
  ): Promise<AudioBuffer> {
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
   */
  private convertFormat(
    audioBuffer: AudioBuffer,
    format: 'int16' | 'float32',
  ): Int16Array | Float32Array {
    if (format === 'int16') {
      return this.toInt16(audioBuffer);
    } else if (format === 'float32') {
      return this.toFloat32(audioBuffer);
    } else {
      throw new Error(`Unsupported format: ${format}`);
    }
  }

  /**
   * Convert to signed 16-bit little-endian PCM (s16le)
   */
  private toInt16(audioBuffer: AudioBuffer): Int16Array {
    const channels = audioBuffer.numberOfChannels;
    const length = audioBuffer.length;
    const totalSamples = length * channels;
    const int16Buffer = new Int16Array(totalSamples);

    // Get channel data
    const channelData: Float32Array[] = [];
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
   */
  private toFloat32(audioBuffer: AudioBuffer): Float32Array {
    const channels = audioBuffer.numberOfChannels;
    const length = audioBuffer.length;
    const totalSamples = length * channels;
    const float32Buffer = new Float32Array(totalSamples);

    // Get channel data
    const channelData: Float32Array[] = [];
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
   * Get frames of a specific size from the processed buffer
   */
  *getFrames(frameSize: number): Generator<Int16Array | Float32Array> {
    if (!this.processedBuffer) {
      throw new Error('No audio data processed yet');
    }

    const bytesPerSample = this.outputFormat === 'int16' ? 2 : 4;
    const samplesPerFrame = Math.floor(frameSize / bytesPerSample);
    const totalSamples = this.processedBuffer.length;

    for (let offset = 0; offset < totalSamples; offset += samplesPerFrame) {
      const end = Math.min(offset + samplesPerFrame, totalSamples);
      yield this.processedBuffer.slice(offset, end);
    }
  }

  /**
   * Create frames as an async generator for better control
   */
  async *getFramesAsync(
    frameSize: number,
  ): AsyncGenerator<Int16Array | Float32Array> {
    for (const frame of this.getFrames(frameSize)) {
      yield frame;
      // Allow other async operations to run
      await new Promise((resolve) => setTimeout(resolve, 0));
    }
  }

  getBuffer(): Int16Array | Float32Array | null {
    return this.processedBuffer;
  }

  getMetadata(): AudioMetadata | null {
    return this.metadata;
  }
}
