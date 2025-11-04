import levelProcessorUrl from '$lib/audio/level.js?url';
import audioProcessorUrl from '$lib/audio/resample.js?url';
import libsamplerateUrl from '@alexanderolsen/libsamplerate-js/dist/libsamplerate.worklet.js?url';

export class AudioSource extends EventTarget {
  audioContext: AudioContext;

  source: AudioNode;
  processor: AudioWorkletNode;
  meter: AudioWorkletNode;

  constructor(audioContext: AudioContext, source: AudioNode) {
    super();
    this.audioContext = audioContext;
    this.source = source;

    this.meter = new AudioWorkletNode(this.audioContext, 'level-processor', {
      numberOfInputs: 1,
      numberOfOutputs: 1,
      channelCount: 2,
      channelCountMode: 'explicit',
      channelInterpretation: 'speakers',
    });

    this.processor = new AudioWorkletNode(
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

    this.source.connect(this.meter);
    this.meter.connect(this.processor);

    this.meter.port.onmessage = (event: MessageEvent<{ level: number }>) => {
      // console.log('AudioSource received level data:', event.data.level);
      this.dispatchEvent(
        new MessageEvent<{ level: number }>('level', { data: event.data }),
      );
    };

    this.processor.port.onmessage = (event: MessageEvent<ArrayBuffer>) => {
      // console.log('AudioSource received audio data of length:', event.data.byteLength);
      this.dispatchEvent(
        new MessageEvent<ArrayBuffer>('audio', { data: event.data }),
      );
    };

    this.dispatchEvent(new Event('ready'));
  }

  static async init(audioContext: AudioContext, source: AudioNode) {
    await audioContext.audioWorklet.addModule(libsamplerateUrl);
    await audioContext.audioWorklet.addModule(audioProcessorUrl);
    await audioContext.audioWorklet.addModule(levelProcessorUrl);

    return new AudioSource(audioContext, source);
  }

  static async fromMicrophone() {
    const stream = await window.navigator.mediaDevices.getUserMedia({
      video: false,
      audio: true,
    });
    const audioContext = new AudioContext({ latencyHint: 'interactive' });
    const source = audioContext.createMediaStreamSource(stream);

    return await AudioSource.init(audioContext, source);
  }

  static async fromFileUrl(fileUrl: string) {
    const response = await fetch(fileUrl);
    const arrayBuffer = await response.arrayBuffer();

    const audioContext = new AudioContext({ sampleRate: 16000 });
    const audioBuffer = await audioContext.decodeAudioData(arrayBuffer);

    const source = audioContext.createBufferSource();
    source.buffer = audioBuffer;

    const cls = await AudioSource.init(audioContext, source);

    source.addEventListener('ended', () => {
      cls.dispatchEvent(new Event('ended'));
    });

    source.start();

    return cls;
  }

  static async fromLocalFile(file: File) {
    const url = URL.createObjectURL(file);
    return await this.fromFileUrl(url);
  }

  get state() {
    return this.audioContext.state;
  }

  async suspend() {
    await this.audioContext.suspend();
  }

  async resume() {
    await this.audioContext.resume();
  }

  async close() {
    if (this.audioContext.state !== 'closed') {
      await this.audioContext.close();
      this.dispatchEvent(new Event('closed'));
    }
  }
}
