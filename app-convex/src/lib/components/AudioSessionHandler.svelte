<script lang="ts">
  import { untrack } from 'svelte';
  import { AudioSessionManager } from '$lib/audioSession.svelte';
  import type { AudioSourceSelection } from '$lib/components/AudioSourceChooser.svelte';
  import type AudioWaveform from '$lib/components/AudioWaveform.svelte';

  interface Props {
    audioSource: AudioSourceSelection;
    websocket: string | undefined;
    waveform: AudioWaveform | undefined;
    onReady?: () => void;
  }

  let { audioSource, websocket, waveform, onReady }: Props = $props();

  const audioSessionManager = new AudioSessionManager();

  audioSessionManager.addEventListener('connected', () => {
    onReady?.();
  });

  // Set audio source
  $effect(() => {
    if (audioSource) {
      return untrack(() => {
        audioSessionManager.setSource(audioSource);
        return () => {
          audioSessionManager.close();
        };
      });
    }
  });

  // Handle level events and socket disconnection
  $effect(() => {
    if (audioSessionManager.source) {
      audioSessionManager.source.addEventListener('level', (event) => {
        const level = (event as MessageEvent).data.level;
        waveform?.addLevel(level);
      });

      audioSessionManager.addEventListener('socketDisconnected', () => {
        let counter = 0;

        const afterDisconnect = () => {
          waveform?.addLevel(0);
          counter++;
          if (counter < 5) {
            setTimeout(afterDisconnect, 200);
          }
        };

        setTimeout(afterDisconnect, 200);
      });
    }
  });

  // Connect when websocket becomes available
  $effect(() => {
    if (websocket) {
      return untrack(() => {
        audioSessionManager.connect(websocket);
        console.log('Connected to websocket');

        return () => audioSessionManager.disconnect();
      });
    }
  });

  // Resume audio source when source and socket ready
  $effect(() => {
    if (audioSessionManager.source) {
      if (audioSessionManager.socket) {
        audioSessionManager.source.resume();
      } else {
        audioSessionManager.source.suspend();
      }
    }
  });

  // Export manager for external access
  export function getManager() {
    return audioSessionManager;
  }

  export function suspend() {
    audioSessionManager.disconnect();
  }
</script>
