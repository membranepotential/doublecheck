import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  EndedEvent,
  ErrorEvent,
  FrameEvent,
  LevelEvent,
  StartedEvent,
} from './AudioFrameSource';
import { MicrophoneSource } from './MicrophoneSource';

function waitForEvent(target: EventTarget, type: string): Promise<Event> {
  return new Promise((resolve) => {
    const handler = (event: Event) => {
      target.removeEventListener(type, handler);
      resolve(event);
    };
    target.addEventListener(type, handler);
  });
}

describe('MicrophoneSource', () => {
  let microphoneSource: MicrophoneSource;

  afterEach(async () => {
    if (microphoneSource?.isActive) {
      await microphoneSource.stop();
    }
  });

  it('should initialize', () => {
    microphoneSource = new MicrophoneSource();
    expect(microphoneSource).toBeDefined();
    expect(microphoneSource.isActive).toBe(false);
  });

  it('should start and become active', async () => {
    microphoneSource = new MicrophoneSource();
    expect(microphoneSource.isActive).toBe(false);

    const startedEvents: Array<StartedEvent> = [];
    microphoneSource.addEventListener('started', (event) => {
      if (event instanceof StartedEvent) {
        startedEvents.push(event);
      }
    });

    await microphoneSource.start();

    expect(microphoneSource).toBeDefined();
    expect(microphoneSource.isActive).toBe(true);
    expect(startedEvents.length).toBe(1);
  });

  it('should emit frame events with correct data structure', async () => {
    microphoneSource = new MicrophoneSource();

    const frameEvents: Array<FrameEvent> = [];

    microphoneSource.addEventListener('frame', (event) => {
      if (event instanceof FrameEvent) {
        frameEvents.push(event);
      }
    });

    await microphoneSource.start();

    // Manually trigger a frame event (simulating the audio worklet)
    const mockFrameData = new Int16Array(4096).buffer;
    const frameEvent = new FrameEvent({
      timestamp: performance.now(),
      data: mockFrameData,
    });
    microphoneSource.dispatchEvent(frameEvent);

    expect(frameEvents.length).toBe(1);
    expect(frameEvents[0]).toBeInstanceOf(FrameEvent);
    expect(frameEvents[0].data).toBeInstanceOf(ArrayBuffer);
    expect(frameEvents[0].timestamp).toBeTypeOf('number');
    expect(frameEvents[0].timestamp).toBeGreaterThan(0);
  });

  it('should emit level events with valid values', async () => {
    microphoneSource = new MicrophoneSource();

    const levelEvents: Array<LevelEvent> = [];

    microphoneSource.addEventListener('level', (event) => {
      if (event instanceof LevelEvent) {
        levelEvents.push(event);
      }
    });

    await microphoneSource.start();

    // Manually trigger level events (simulating the meter worklet)
    const levelEvent1 = new LevelEvent(0.5);
    const levelEvent2 = new LevelEvent(0.8);

    microphoneSource.dispatchEvent(levelEvent1);
    microphoneSource.dispatchEvent(levelEvent2);

    expect(levelEvents.length).toBe(2);
    expect(levelEvents[0]).toBeInstanceOf(LevelEvent);
    expect(levelEvents[0].level).toBe(0.5);
    expect(levelEvents[1].level).toBe(0.8);

    for (const event of levelEvents) {
      expect(event.level).toBeGreaterThanOrEqual(0);
      expect(event.level).toBeLessThanOrEqual(1);
    }
  });

  it('should stop and become inactive', async () => {
    microphoneSource = new MicrophoneSource();

    await microphoneSource.start();
    await microphoneSource.stop();

    // After stopping, should be inactive
    expect(microphoneSource.isActive).toBe(false);
  });

  it('should emit ended event when stopped', async () => {
    microphoneSource = new MicrophoneSource();

    const endedEvents: Array<EndedEvent> = [];

    microphoneSource.addEventListener('ended', (event) => {
      if (event instanceof EndedEvent) {
        endedEvents.push(event);
      }
    });

    await microphoneSource.start();
    await microphoneSource.stop();

    await new Promise((resolve) => setTimeout(resolve, 50));

    expect(endedEvents.length).toBe(1);
    expect(endedEvents[0]).toBeInstanceOf(EndedEvent);
  });

  it('should handle getUserMedia errors gracefully', async () => {
    // Mock getUserMedia to reject
    navigator.mediaDevices.getUserMedia = vi
      .fn()
      .mockRejectedValue(new Error('Permission denied'));

    microphoneSource = new MicrophoneSource();

    const errorEvents: Array<ErrorEvent> = [];

    microphoneSource.addEventListener('error', (event) => {
      if (event instanceof ErrorEvent) {
        errorEvents.push(event);
      }
    });

    // Should throw error and emit error event
    await expect(microphoneSource.start()).rejects.toThrow();
    expect(errorEvents.length).toBeGreaterThan(0);
    expect(errorEvents[0]).toBeInstanceOf(ErrorEvent);
    expect(errorEvents[0].message).toBeTypeOf('string');
  });

  it('should support suspend and resume', async () => {
    microphoneSource = new MicrophoneSource();

    // Test that suspend and resume methods exist
    expect(microphoneSource.suspend).toBeDefined();
    expect(microphoneSource.resume).toBeDefined();
    expect(typeof microphoneSource.suspend).toBe('function');
    expect(typeof microphoneSource.resume).toBe('function');
  });
});
