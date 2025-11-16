import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { FileSource } from './FileSource';
import {
  FrameEvent,
  LevelEvent,
  EndedEvent,
  ErrorEvent,
} from './AudioFrameSource';
import { generateTestAudioFile } from './testHelpers';

describe('FileSource', () => {
  let fileSource: FileSource;
  let testFile: File;

  beforeEach(() => {
    // Generate a short test audio file (0.5 seconds, 440Hz sine wave)
    testFile = generateTestAudioFile(0.5, 44100, 440);
  });

  afterEach(async () => {
    if (fileSource?.isActive) {
      await fileSource.stop();
    }
  });

  it('should initialize with default options', () => {
    fileSource = new FileSource(testFile);
    expect(fileSource).toBeDefined();
    expect(fileSource.isActive).toBe(false);
  });

  it('should initialize with custom options', () => {
    fileSource = new FileSource(testFile, {
      speedMultiplier: 1.0,
      frameSize: 8192,
    });
    expect(fileSource).toBeDefined();
    expect(fileSource.isActive).toBe(false);
  });

  it('should start and become active', async () => {
    fileSource = new FileSource(testFile);
    expect(fileSource.isActive).toBe(false);

    await fileSource.start();
    expect(fileSource.isActive).toBe(true);
  });

  it('should emit frame events with correct data structure', async () => {
    fileSource = new FileSource(testFile, { frameSize: 4096 });

    const frameEvents: Array<FrameEvent> = [];

    fileSource.addEventListener('frame', (event) => {
      if (event instanceof FrameEvent) {
        frameEvents.push(event);
      }
    });

    await fileSource.start();

    // Wait for at least one frame
    await new Promise((resolve) => {
      const checkFrames = () => {
        if (frameEvents.length > 0) {
          resolve(null);
        } else {
          setTimeout(checkFrames, 50);
        }
      };
      checkFrames();
    });

    expect(frameEvents.length).toBeGreaterThan(0);

    const firstFrame = frameEvents[0];
    expect(firstFrame).toBeInstanceOf(FrameEvent);
    expect(firstFrame.data).toBeInstanceOf(ArrayBuffer);
    expect(firstFrame.timestamp).toBeTypeOf('number');
    expect(firstFrame.timestamp).toBeGreaterThan(0);
  });

  it('should emit level events with valid values', async () => {
    fileSource = new FileSource(testFile);

    const levelEvents: Array<LevelEvent> = [];

    fileSource.addEventListener('level', (event) => {
      if (event instanceof LevelEvent) {
        levelEvents.push(event);
      }
    });

    await fileSource.start();

    // Wait for some level events
    await new Promise((resolve) => {
      const checkLevels = () => {
        if (levelEvents.length > 0) {
          resolve(null);
        } else {
          setTimeout(checkLevels, 50);
        }
      };
      checkLevels();
    });

    expect(levelEvents.length).toBeGreaterThan(0);

    for (const levelEvent of levelEvents) {
      expect(levelEvent).toBeInstanceOf(LevelEvent);
      expect(levelEvent.level).toBeTypeOf('number');
      expect(levelEvent.level).toBeGreaterThanOrEqual(0);
      expect(levelEvent.level).toBeLessThanOrEqual(1);
    }
  });

  it('should emit ended event when streaming completes', async () => {
    fileSource = new FileSource(testFile, { speedMultiplier: 10.0 }); // Speed up for faster test

    const endedEvents: Array<EndedEvent> = [];

    fileSource.addEventListener('ended', (event) => {
      if (event instanceof EndedEvent) {
        endedEvents.push(event);
      }
    });

    await fileSource.start();

    // Wait for ended event (with timeout)
    await new Promise<void>((resolve, reject) => {
      const timeout = setTimeout(() => {
        reject(new Error('Timeout waiting for ended event'));
      }, 5000);

      const checkEnded = () => {
        if (endedEvents.length > 0) {
          clearTimeout(timeout);
          resolve();
        } else {
          setTimeout(checkEnded, 50);
        }
      };
      checkEnded();
    });

    expect(endedEvents.length).toBe(1);
    expect(endedEvents[0]).toBeInstanceOf(EndedEvent);
  });

  it('should stop streaming and become inactive', async () => {
    fileSource = new FileSource(testFile);

    await fileSource.start();
    expect(fileSource.isActive).toBe(true);

    await fileSource.stop();
    expect(fileSource.isActive).toBe(false);
  });

  it('should emit frames at the correct rate based on speed multiplier', async () => {
    const speedMultiplier = 4.0;
    fileSource = new FileSource(testFile, { speedMultiplier });

    const frameEvents: Array<FrameEvent> = [];

    fileSource.addEventListener('frame', (event) => {
      if (event instanceof FrameEvent) {
        frameEvents.push(event);
      }
    });

    await fileSource.start();

    // Collect frames for a short period
    await new Promise((resolve) => setTimeout(resolve, 500));

    // Should have received multiple frames
    expect(frameEvents.length).toBeGreaterThan(2);

    // Check that frames are emitted with reasonable timing
    if (frameEvents.length >= 2) {
      const timeBetweenFrames =
        frameEvents[1].timestamp - frameEvents[0].timestamp;
      // Should be less than the duration at normal speed due to multiplier
      expect(timeBetweenFrames).toBeLessThan(100); // Reasonable threshold
    }

    await fileSource.stop();
  });

  it('should handle errors gracefully', async () => {
    // Create an invalid file
    const invalidFile = new File(['invalid audio data'], 'invalid.wav', {
      type: 'audio/wav',
    });
    fileSource = new FileSource(invalidFile);

    const errorEvents: Array<ErrorEvent> = [];

    fileSource.addEventListener('error', (event) => {
      if (event instanceof ErrorEvent) {
        errorEvents.push(event);
      }
    });

    // Should throw error and emit error event
    await expect(fileSource.start()).rejects.toThrow();
    expect(errorEvents.length).toBeGreaterThan(0);
    expect(errorEvents[0]).toBeInstanceOf(ErrorEvent);
    expect(errorEvents[0].message).toBeTypeOf('string');
  });

  it('should emit frames with Int16 data', async () => {
    fileSource = new FileSource(testFile);

    const frameEvents: Array<FrameEvent> = [];

    fileSource.addEventListener('frame', (event) => {
      if (event instanceof FrameEvent) {
        frameEvents.push(event);
      }
    });

    await fileSource.start();

    // Wait for at least one frame
    await new Promise((resolve) => {
      const checkFrames = () => {
        if (frameEvents.length > 0) {
          resolve(null);
        } else {
          setTimeout(checkFrames, 50);
        }
      };
      checkFrames();
    });

    // Check that the frame data is Int16Array data
    const frameData = new Int16Array(frameEvents[0].data);
    expect(frameData.length).toBeGreaterThan(0);

    // Check values are in Int16 range
    for (let i = 0; i < Math.min(10, frameData.length); i++) {
      expect(frameData[i]).toBeGreaterThanOrEqual(-32768);
      expect(frameData[i]).toBeLessThanOrEqual(32767);
    }

    await fileSource.stop();
  });
});
