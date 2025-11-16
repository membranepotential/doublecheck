<script lang="ts">
  import { untrack } from 'svelte';

  import {
    type AudioFrameSource,
    FileSource,
    MicrophoneSource,
  } from '$lib/audio/sources';
  import { sendWithBackpressure } from '$lib/audio/ws';
  import type { AudioSourceSelection } from '$lib/components/AudioSourceChooser.svelte';
  import type AudioWaveform from '$lib/components/AudioWaveform.svelte';

  interface Props {
    audioSource: AudioSourceSelection;
    websocket: string | undefined;
    waveform: AudioWaveform | undefined;
    readonly suspendable?: boolean;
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
  let error = $state<string | null>(null);

  // Set audio source
  $effect(() => {
    if (audioSource) {
      untrack(async () => {
        try {
          // Create source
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
            error = message;
            console.error('Audio source error:', error);
          });

          // Listen to ended events
          source.addEventListener('ended', async () => {
            await source?.stop();
            closeSocket;
            source = null;
            socket = null;
          });

          // Start the source
          await source.start();
        } catch (err) {
          error =
            err instanceof Error ? err.message : 'Failed to initialize source';
          console.error('Failed to initialize audio source:', err);
        }
      });

      // Cleanup
      return () => {
        source?.stop();
        source = null;
      };
    }
  });

  // Connect to WebSocket
  $effect(() => {
    if (websocket) {
      return untrack(() => {
        socket = new WebSocket(websocket);

        socket.onopen = () => {
          console.log('WebSocket connected');
          if (source) {
            onReady?.();
          }
        };

        socket.onerror = (err) => {
          error = 'WebSocket error';
          console.error('WebSocket error:', err);
        };

        socket.onclose = () => {
          console.log('WebSocket closed');
          socket = null;

          // Add zero levels after disconnect for waveform fadeout
          let counter = 0;
          const afterDisconnect = () => {
            waveform?.addLevel(0);
            counter++;
            if (counter < 5) {
              setTimeout(afterDisconnect, 200);
            }
          };
          setTimeout(afterDisconnect, 200);
        };

        // Cleanup
        return () => {
          closeSocket();
          socket = null;
        };
      });
    }
  });

  // Suspend/resume based on socket connection
  $effect(() => {
    if (source) {
      if (socket?.readyState === WebSocket.OPEN) {
        source.resume?.();
      } else {
        source.suspend?.();
      }
    }
  });

  function closeSocket() {
    if (socket) {
      socket.close(1000);
    }
  }

  export function suspend() {
    closeSocket();
  }
</script>
