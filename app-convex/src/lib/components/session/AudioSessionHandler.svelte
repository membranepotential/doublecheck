<script lang="ts">
  import { untrack } from 'svelte';

  import type { AudioSourceSelection } from '$lib/audio/sources';
  import {
    type AudioFrameSource,
    FileSource,
    MicrophoneSource,
  } from '$lib/audio/sources';
  import { sendWithBackpressure } from '$lib/audio/ws';
  import type AudioWaveform from '$lib/components/session/AudioWaveform.svelte';
  import { modals } from '$lib/modals.svelte';

  interface Props {
    audioSource: AudioSourceSelection;
    websocket: string | undefined;
    waveform: AudioWaveform | undefined;
    suspendable?: boolean;
    onReady?: () => void;
  }

  let {
    audioSource,
    websocket,
    waveform,
    suspendable = $bindable(false),
    onReady,
  }: Props = $props();

  let source = $state<AudioFrameSource | null>(null);
  let socket = $state<WebSocket | null>(null);

  function openSource() {
    try {
      if (audioSource.type === 'microphone') {
        source = new MicrophoneSource();
      } else if (audioSource.type === 'file' && audioSource.file) {
        source = new FileSource(audioSource.file, {
          speedMultiplier: audioSource.playbackSpeed ?? 1.0,
          frameSize: 4096,
        });
      } else {
        return;
      }

      suspendable = source.suspendable;

      // Listen to level events
      source.addEventListener('level', ({ level }) =>
        waveform?.addLevel(level),
      );

      // Listen to frame events
      source.addEventListener('frame', async ({ data }) => {
        if (socket && socket.readyState === WebSocket.OPEN) {
          await sendWithBackpressure(socket, data);
        }
      });

      // Listen to error events
      source.addEventListener('error', ({ message }) => {
        console.error('Audio source error:', message);
        modals.open('errorMessage', {
          message: 'Audio source error: ' + message,
        });
      });

      // Listen to started events
      source.addEventListener('started', () => {
        console.debug('Audio source started');
      });

      // Listen to ended events
      source.addEventListener('ended', async () => {
        console.debug('Audio source ended');
        await stopSource();
        closeSocket();
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : '';
      console.error('Failed to initialize audio source:', message);
      modals.open('errorMessage', {
        message: 'Failed to initialize audio source: ' + message,
      });
    }
  }

  async function startSource() {
    return await source?.start();
  }

  async function stopSource() {
    await source?.stop();
    source = null;
  }

  // Set audio source
  $effect(() => {
    if (audioSource) {
      untrack(() => {
        openSource();
      });

      return () => {
        stopSource();
      };
    }
  });

  function connect(url: string) {
    if (socket) {
      closeSocket();
    }

    socket = new WebSocket(url);

    socket.onopen = () => {
      console.debug('WebSocket connected');

      if (source && !source.isActive) {
        startSource();
        onReady?.();
      } else if (source && source.isActive) {
        source.resume?.();
      }
    };

    socket.onerror = (err) => {
      console.error('WebSocket error:', err);
      modals.open('errorMessage', {
        message: 'WebSocket error occurred. Please try again.',
      });
    };

    socket.onclose = () => {
      console.debug('WebSocket closed');
      socket = null;
    };
  }

  function closeSocket() {
    if (socket && socket.readyState === WebSocket.OPEN) {
      socket.close(1000);
    }
  }

  // Connect to WebSocket
  $effect(() => {
    if (websocket) {
      untrack(() => {
        connect(websocket);
      });

      return () => {
        console.debug('Websocket url has reset, closing socket');
        closeSocket();
      };
    }
  });

  export function suspend() {
    source?.suspend?.();
    closeSocket();
  }
</script>
