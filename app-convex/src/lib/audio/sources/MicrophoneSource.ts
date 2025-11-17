import libsamplerateUrl from '@alexanderolsen/libsamplerate-js/dist/libsamplerate.worklet.js?url';
import levelProcessorUrl from '../worklets/level.js?url';
import audioProcessorUrl from '../worklets/resample.js?url';

import {
  AudioFrameSource,
  EndedEvent,
  ErrorEvent,
  FrameEvent,
  LevelEvent,
  StartedEvent,
} from './AudioFrameSource';

export class MicrophoneSource extends AudioFrameSource {
  readonly speedMultiplier: number = 1.0;

  private audioContext: AudioContext | null = null;
  private mediaStream: MediaStream | null = null;
  private sourceNode: MediaStreamAudioSourceNode | null = null;
  private meterNode: AudioWorkletNode | null = null;
  private processorNode: AudioWorkletNode | null = null;

  constructor() {
    super();
  }

  async requestMediaStream(): Promise<MediaStream> {
    const mediaStream = await navigator.mediaDevices.getUserMedia({
      video: false,
      audio: true,
    });

    if (!mediaStream) {
      throw new Error('Microphone access denied or not available');
    }

    return mediaStream;
  }

  async start(): Promise<void> {
    try {
      this.mediaStream = await this.requestMediaStream();

      this.audioContext = new AudioContext({ latencyHint: 'interactive' });
      this.audioContext.addEventListener('statechange', (evt) => {
        const audioContext = evt.target as AudioContext;
        if (audioContext?.state === 'running') {
          this.dispatchEvent(new StartedEvent());
        } else if (audioContext?.state === 'closed') {
          this.dispatchEvent(new EndedEvent());
        }
      });

      // Load worklets
      await this.audioContext.audioWorklet.addModule(libsamplerateUrl);
      await this.audioContext.audioWorklet.addModule(audioProcessorUrl);
      await this.audioContext.audioWorklet.addModule(levelProcessorUrl);

      this.sourceNode = this.audioContext.createMediaStreamSource(
        this.mediaStream,
      );

      this.meterNode = new AudioWorkletNode(
        this.audioContext,
        'level-processor',
        {
          numberOfInputs: 1,
          numberOfOutputs: 1,
          channelCount: 2,
          channelCountMode: 'explicit',
          channelInterpretation: 'speakers',
        },
      );

      this.meterNode.port.onmessage = (
        event: MessageEvent<{ level: number }>,
      ) => {
        this.dispatchEvent(new LevelEvent(event.data.level));
      };

      this.processorNode = new AudioWorkletNode(
        this.audioContext,
        'resample-processor',
        {
          numberOfInputs: 1,
          numberOfOutputs: 0,
          channelCount: 2,
          channelCountMode: 'explicit',
          channelInterpretation: 'speakers',
        },
      );

      this.processorNode.port.onmessage = (
        event: MessageEvent<ArrayBuffer>,
      ) => {
        this.dispatchEvent(
          new FrameEvent({ timestamp: performance.now(), data: event.data }),
        );
      };

      this.sourceNode.connect(this.meterNode);
      this.meterNode.connect(this.processorNode);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Failed to initialize microphone';
      this.dispatchEvent(new ErrorEvent(message));
      throw err;
    }
  }

  async stop(): Promise<void> {
    // Stop media stream tracks
    this.mediaStream?.getTracks().forEach((track) => track.stop());

    // Close audio context
    if (this.audioContext?.state !== 'closed') {
      await this.audioContext?.close();
    }

    // Clear references
    this.sourceNode = null;
    this.meterNode = null;
    this.processorNode = null;
    this.mediaStream = null;
    this.audioContext = null;
  }

  async suspend(): Promise<void> {
    console.debug('Suspending MicrophoneSource audio context');
    await this.audioContext?.suspend();
  }

  async resume(): Promise<void> {
    console.debug('Resuming MicrophoneSource audio context');
    await this.audioContext?.resume();
  }

  get isActive(): boolean {
    return (
      this.audioContext?.state === 'running' ||
      this.audioContext?.state === 'suspended'
    );
  }
}
