import type { Id } from '../convex/_generated/dataModel';

import { AudioSource } from '$lib/audio';
import type { AudioSourceSelection } from '$lib/components/AudioSourceChooser.svelte';
import { TranscriptionSocket } from './socket';

export class AudioSessionManager extends EventTarget {
	audioSource = $state<AudioSource | null>(null);
	transcriptionSocket = $state<TranscriptionSocket | null>(null);
	error = $state<string | null>(null);

	constructor() {
		super();
		this.handleAudio = this.handleAudio.bind(this);
		this.handleEnded = this.handleEnded.bind(this);

		$effect(() => {
			if (this.audioSource && this.transcriptionSocket) {
				this.dispatchEvent(new Event('connected'));
			}
		});
	}

	async setSource(audioSourceSelection: AudioSourceSelection) {
		try {
			this.error = null;

			if (audioSourceSelection.type === 'microphone') {
				this.audioSource = await AudioSource.fromMicrophone();
			} else if (audioSourceSelection.type === 'file' && audioSourceSelection.file) {
				this.audioSource = await AudioSource.fromLocalFile(audioSourceSelection.file);
			} else {
				this.audioSource = null;
				return;
			}

			this.audioSource.addEventListener('audio', this.handleAudio);
			this.audioSource.addEventListener('ended', this.handleEnded);

			this.dispatchEvent(new Event('sourceConnected'));
		} catch (err) {
			this.error = err instanceof Error ? err.message : 'Failed to initialize audio source';
			await this.close();
		}
	}

	handleAudio(event: Event) {
		this.transcriptionSocket?.send((event as MessageEvent).data);
	}

	handleEnded() {
		this.close();
		this.disconnect();
	}

	async connect(url: string, sessionId: Id<'sessions'>) {
		this.disconnect();
		this.transcriptionSocket = new TranscriptionSocket(url, sessionId);

		this.dispatchEvent(new Event('socketConnected'));
	}

	disconnect() {
		if (this.transcriptionSocket) {
			this.transcriptionSocket.close();
			this.transcriptionSocket = null;

			this.dispatchEvent(new Event('socketDisconnected'));
		}
	}

	async close() {
		if (this.audioSource) {
			console.log('Closing audio source');
			await this.audioSource?.close();
			this.audioSource = null;

			this.dispatchEvent(new Event('sourceDisconnected'));
		}
	}
}
