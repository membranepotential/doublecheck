import { AudioSource } from '$lib/audio';
import type { AudioSourceSelection } from '$lib/components/AudioSourceChooser.svelte';

export class AudioSessionManager extends EventTarget {
  socket = $state<WebSocket | null>(null);
  source = $state<AudioSource | null>(null);
  error = $state<string | null>(null);

  constructor() {
    super();
    this.handleAudio = this.handleAudio.bind(this);
    this.handleEnded = this.handleEnded.bind(this);

    $effect(() => {
      if (this.source && this.socket) {
        this.dispatchEvent(new Event('connected'));
      }
    });
  }

  async setSource(audioSourceSelection: AudioSourceSelection) {
    try {
      this.error = null;

      if (audioSourceSelection.type === 'microphone') {
        this.source = await AudioSource.fromMicrophone();
      } else if (
        audioSourceSelection.type === 'file' &&
        audioSourceSelection.file
      ) {
        this.source = await AudioSource.fromLocalFile(
          audioSourceSelection.file,
        );
      } else {
        this.source = null;
        return;
      }

      this.source.addEventListener('audio', this.handleAudio);
      this.source.addEventListener('ended', this.handleEnded);

      this.dispatchEvent(new Event('sourceConnected'));
    } catch (err) {
      this.error =
        err instanceof Error
          ? err.message
          : 'Failed to initialize audio source';
      await this.close();
    }
  }

  handleAudio(event: Event) {
    if (this.socket && this.socket.readyState === WebSocket.OPEN) {
      this.socket.send((event as MessageEvent).data);
    }
  }

  async handleEnded() {
    await this.close();
    this.disconnect();
  }

  connect(url: string) {
    this.disconnect();
    this.socket = new WebSocket(url);
    this.dispatchEvent(new Event('socketConnected'));
  }

  disconnect() {
    if (this.socket) {
      this.socket.close(1000);
      this.socket = null;
      this.dispatchEvent(new Event('socketDisconnected'));
    }
  }

  async close() {
    if (this.source) {
      console.log('Closing audio source');

      await this.source.close();
      this.source = null;

      this.dispatchEvent(new Event('sourceDisconnected'));
    }
  }
}
