import type { Id } from '../convex/_generated/dataModel';

import { AudioSource } from '$lib/audio';
import type { AudioSourceSelection } from '$lib/components/AudioSourceChooser.svelte';
import { TranscriptionSocket } from './socket';

export class AudioSessionManager {
	audioSource = $state<AudioSource | null>(null);
	transcriptionSocket = $state<TranscriptionSocket | null>(null);
	error = $state<string | null>(null);

	constructor() {
		this.handleAudio = this.handleAudio.bind(this);
	}

	async setSource(audioSourceSelection: AudioSourceSelection) {
		try {
			this.error = null;

			if (audioSourceSelection.type === 'microphone') {
				this.audioSource = await AudioSource.fromMicrophone();
			} else if (audioSourceSelection.type === 'file' && audioSourceSelection.file) {
				this.audioSource = await AudioSource.fromLocalFile(audioSourceSelection.file);
			}

			this.audioSource?.addEventListener('audio', this.handleAudio);
		} catch (err) {
			this.error = err instanceof Error ? err.message : 'Failed to initialize audio source';
			await this.close();
		}
	}

	handleAudio(event: Event) {
		this.transcriptionSocket?.send((event as MessageEvent).data);
	}

	async connect(url: string, sessionId: Id<'sessions'>) {
		this.disconnect();
		this.transcriptionSocket = new TranscriptionSocket(url, sessionId);
	}

	disconnect() {
		if (this.transcriptionSocket) {
			console.log('Disconnecting transcription socket');
			this.transcriptionSocket.close();
			this.transcriptionSocket = null;
		}
	}

	async close() {
		if (this.audioSource) {
			console.log('Closing audio source');
			await this.audioSource?.close();
			this.audioSource = null;
		}
	}
}
