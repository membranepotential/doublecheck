import { AudioFileProcessor } from '../fileProcessor';
import {
  AudioFrameSource,
  EndedEvent,
  ErrorEvent,
  FrameEvent,
  LevelEvent,
  StartedEvent,
} from './AudioFrameSource';

export interface FileSourceOptions {
  speedMultiplier?: number; // Default 2.0 (2x speed)
  frameSize?: number; // Default 4096 bytes
}

export class FileSource extends AudioFrameSource {
  readonly speedMultiplier: number;

  private file: File;
  private frameSize: number;
  private processedBuffer: Int16Array | null = null;
  private isStreaming: boolean = false;
  private streamingTask: Promise<void> | null = null;

  constructor(file: File, options: FileSourceOptions = {}) {
    super();
    this.file = file;
    this.speedMultiplier = options.speedMultiplier ?? 2.0;
    this.frameSize = options.frameSize ?? 4096;
  }

  async start(): Promise<void> {
    try {
      // 1. Process file to Int16Array
      const processor = new AudioFileProcessor({
        targetSampleRate: 16000,
        targetChannels: 1,
        outputFormat: 'int16',
      });

      const result = await processor.processAudio(this.file);
      this.processedBuffer = result.buffer as Int16Array;

      // 2. Start streaming frames
      this.isStreaming = true;
      this.streamingTask = this.streamFrames();
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Failed to process audio file';
      this.dispatchEvent(new ErrorEvent(message));
      throw err;
    }
  }

  private async streamFrames(): Promise<void> {
    if (!this.processedBuffer) return;

    const sampleRate = 16000;
    const bytesPerSample = 2; // Int16
    const samplesPerFrame = this.frameSize / bytesPerSample;
    const frameDurationMs = (samplesPerFrame / sampleRate) * 1000;
    const targetDelayMs = frameDurationMs / this.speedMultiplier;

    this.dispatchEvent(new StartedEvent());

    let currentOffset = 0;
    let lastFrameTime = performance.now();

    while (currentOffset < this.processedBuffer.length && this.isStreaming) {
      if (!this.isStreaming) break;

      // Extract frame
      const end = Math.min(
        currentOffset + samplesPerFrame,
        this.processedBuffer.length,
      );
      const frameData = this.processedBuffer.slice(currentOffset, end);

      // Calculate level from frame
      const level = this.calculateLevel(frameData);
      this.dispatchEvent(new LevelEvent(level));

      // Speed limiting
      const now = performance.now();
      const elapsed = now - lastFrameTime;
      const waitTime = targetDelayMs - elapsed;
      if (waitTime > 0) {
        await new Promise((resolve) => setTimeout(resolve, waitTime));
      }
      lastFrameTime = performance.now();

      // Emit frame
      this.dispatchEvent(
        new FrameEvent({
          timestamp: performance.now(),
          data: frameData.buffer,
        }),
      );

      currentOffset += samplesPerFrame;
    }

    // Finished streaming
    this.isStreaming = false;
    this.dispatchEvent(new EndedEvent());
  }

  private calculateLevel(samples: Int16Array): number {
    let sum = 0;
    for (let i = 0; i < samples.length; i++) {
      const normalized = samples[i] / 32768; // Normalize to -1.0 to 1.0
      sum += normalized * normalized;
    }
    return Math.sqrt(sum / samples.length);
  }

  async stop(): Promise<void> {
    this.isStreaming = false;
    if (this.streamingTask) {
      await this.streamingTask;
    }
    this.processedBuffer = null;
  }

  get isActive(): boolean {
    return this.isStreaming;
  }
}
