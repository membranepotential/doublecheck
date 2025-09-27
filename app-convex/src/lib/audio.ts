import levelProcessorUrl from '$lib/audio/level.js?url';
import audioProcessorUrl from '$lib/audio/resample.js?url';
import libsamplerateUrl from '@alexanderolsen/libsamplerate-js/dist/libsamplerate.worklet.js?url';

export class AudioSource extends EventTarget {
	audioContext: AudioContext;

	source: AudioNode | null = null;
	processor: AudioWorkletNode | null = null;
	meter: AudioWorkletNode | null = null;

	closing: boolean = false;

	constructor() {
		super();
		this.audioContext = new AudioContext({ latencyHint: 'interactive' });
	}

	static async fromMicrophone() {
		const cls = new AudioSource();

		const stream = await window.navigator.mediaDevices.getUserMedia({ video: false, audio: true });
		const source = cls.audioContext.createMediaStreamSource(stream);

		await cls.init(source);
		return cls;
	}

	static async fromFileUrl(fileUrl: string) {
		const cls = new AudioSource();

		const response = await fetch(fileUrl);
		const arrayBuffer = await response.arrayBuffer();
		const source = cls.audioContext.createBufferSource();
		source.buffer = await cls.audioContext.decodeAudioData(arrayBuffer);

		await cls.init(source);
		source.start(0);

		source.onended = () => {
			cls.dispatchEvent(new Event('ended'));
		};

		return cls;
	}

	static async fromLocalFile(file: File) {
		const url = URL.createObjectURL(file);
		return await this.fromFileUrl(url);
	}

	async init(source: AudioNode) {
		await this.audioContext.audioWorklet.addModule(libsamplerateUrl);
		await this.audioContext.audioWorklet.addModule(audioProcessorUrl);
		await this.audioContext.audioWorklet.addModule(levelProcessorUrl);

		this.meter = new AudioWorkletNode(this.audioContext, 'level-processor', {
			numberOfInputs: 1,
			numberOfOutputs: 1,
			channelCount: 2,
			channelCountMode: 'explicit',
			channelInterpretation: 'speakers'
		});

		this.processor = new AudioWorkletNode(this.audioContext, 'resample-processor', {
			numberOfInputs: 1,
			numberOfOutputs: 0,
			channelCount: 2,
			channelCountMode: 'explicit',
			channelInterpretation: 'speakers'
		});

		this.source = source;
		this.source.connect(this.meter);
		this.meter.connect(this.processor);

		this.meter.port.onmessage = (event: MessageEvent<{ level: number }>) => {
			this.dispatchEvent(new MessageEvent<{ level: number }>('level', { data: event.data }));
		};

		this.processor.port.onmessage = (event: MessageEvent<ArrayBuffer>) => {
			this.dispatchEvent(new MessageEvent<ArrayBuffer>('audio', { data: event.data }));
		};

		this.audioContext.resume();

		this.dispatchEvent(new Event('ready'));
	}

	async close() {
		if (!this.closing && this.audioContext.state !== 'closed') {
			this.closing = true;
			await this.audioContext.close();
			this.dispatchEvent(new Event('closed'));
			this.closing = false;
		}
	}
}
