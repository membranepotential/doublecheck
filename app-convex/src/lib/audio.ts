import audioProcessorUrl from '$lib/resample.js?url';

export class AudioSource extends EventTarget {
	audioContext: AudioContext;

	source: AudioNode | null = null;
	processor: AudioWorkletNode | null = null;

	closing: boolean = false;

	constructor() {
		super();
		this.audioContext = new AudioContext();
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

		return cls;
	}

	static async fromLocalFile(file: File) {
		const url = URL.createObjectURL(file);
		return await this.fromFileUrl(url);
	}

	async init(source: AudioNode) {
		await this.audioContext.audioWorklet.addModule(audioProcessorUrl);

		this.processor = new AudioWorkletNode(this.audioContext, 'resample-processor', {
			numberOfInputs: 1,
			numberOfOutputs: 0,
			channelCount: 2,
			channelCountMode: 'explicit',
			channelInterpretation: 'speakers'
		});

		this.source = source;
		this.source.connect(this.processor);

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
