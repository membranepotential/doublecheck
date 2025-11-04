<script lang="ts">
  import { useConvexClient, useQuery } from 'convex-svelte';
  import { untrack } from 'svelte';
  import { flip } from 'svelte/animate';
  import { quintOut } from 'svelte/easing';
  import { fly } from 'svelte/transition';

  import { api } from '$convex/_generated/api.js';
  import type { Id } from '$convex/_generated/dataModel.js';

  import { AudioSessionManager } from '$lib/audioSession.svelte';
  import type { AudioSourceSelection } from '$lib/components/AudioSourceChooser.svelte';
  import AudioWaveform from '$lib/components/AudioWaveform.svelte';
  import CaptionTicker from '$lib/components/CaptionTicker.svelte';
  import ElapsedTimeClock from '$lib/components/ElapsedTimeClock.svelte';
  import FactCounter from '$lib/components/FactCounter.svelte';
  import LoadingAnimation from '$lib/components/LoadingAnimation.svelte';
  import ResultRow from '$lib/components/ResultRow.svelte';

  const client = useConvexClient();

  interface Props {
    sessionId: Id<'sessions'>;
    audioSource: AudioSourceSelection;
    onReady?: () => void;
    exit: () => void;
  }

  let { sessionId, audioSource, onReady, exit }: Props = $props();

  const sessionQuery = useQuery(api.session.view, () => ({ sessionId }));
  const session = $derived(sessionQuery?.data);

  const websocket = $derived(session?.websocket);
  const statements = $derived(session?.statements ?? []);
  let sessionState = $derived(session?.state ?? 'loading');

  let waveform = $state<AudioWaveform>();
  const audioSessionManager = new AudioSessionManager();

  audioSessionManager.addEventListener('connected', () => {
    onReady?.();
  });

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

  // TODO: Ensure that pause/resume doesnt have a race condition

  async function pause() {
    sessionState = 'paused';
    await audioSessionManager.source?.suspend();
    audioSessionManager.disconnect();
  }

  async function resume() {
    sessionState = 'running';
    await client.mutation(api.transcription.create, { sessionId });
  }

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
    if (audioSessionManager.source && audioSessionManager.socket) {
      audioSessionManager.source.resume();
    }
  });

  // Inhibit display sleep during recording
  let wakeLock: WakeLockSentinel | null = null;
  $effect(() => {
    if (sessionState === 'running') {
      navigator.wakeLock
        .request('screen')
        .then((lock) => {
          wakeLock = lock;
        })
        .catch((err) => {
          console.error('Failed to acquire wake lock:', err);
        });

      return () => {
        if (wakeLock) {
          wakeLock
            .release()
            .then(() => {
              wakeLock = null;
            })
            .catch((err) => {
              console.error('Failed to release wake lock:', err);
            });
        }
      };
    }
  });
</script>

<header
  class="grid grid-cols-3 items-center p-4 bg-card-bg/50 backdrop-blur border-b border-app-border"
>
  <!-- Left: Back Button -->
  <div class="flex items-center justify-start">
    <button
      onclick={exit}
      class="flex items-center gap-2 text-app-secondary hover:text-app-primary transition-colors cursor-pointer"
      aria-label="Stop session and go back"
    >
      <svg
        class="w-5 h-5"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <polyline points="15 18 9 12 15 6"></polyline>
      </svg>
    </button>
  </div>

  <!-- Center: Heading -->
  <div class="flex items-center justify-center">
    <div class="flex items-center gap-1.5 text-app-primary">
      <span class="font-afacad font-medium"> Doublecheck </span>
    </div>
  </div>

  <!-- Right: Volume and Timer -->
  <div class="flex items-center justify-end gap-6 h-full">
    {#if sessionState == 'running'}
      <AudioWaveform barCount={5} bind:this={waveform} />
    {:else if sessionState == 'paused'}
      <!-- TODO: Toolbar for stopped session -->
    {/if}

    {#if session?.duration}
      <ElapsedTimeClock
        elapsed={session.duration.elapsed}
        runningSince={session.duration.runningSince}
      />
    {/if}
  </div>
</header>

{#if sessionState == 'running'}
  <!-- Caption Ticker -->
  <CaptionTicker {sessionId} />
{/if}

<main class="flex-1 flex flex-col overflow-y-scroll">
  {#if !statements.length}
    <!-- Empty State with Loading Animation -->
    <div class="flex-1 flex flex-col items-center justify-center p-6 bg-app-bg">
      <!-- Loading Animation -->
      <LoadingAnimation />
    </div>
  {:else}
    <!-- Results State -->
    <div class="flex-1 p-4">
      <!-- Mobile: Single Column, Desktop: Two Columns -->
      <div class="lg:grid lg:grid-cols-3 lg:gap-6">
        <!-- Results Rows - Left Column -->
        <div class="lg:col-span-2">
          <div class="space-y-4">
            {#each statements as statement (statement._id)}
              <div
                class="transition-opacity duration-300 ease-out"
                animate:flip={{ duration: 500, easing: quintOut }}
                in:fly={{ y: -30, duration: 400, easing: quintOut }}
              >
                <ResultRow {statement} />
              </div>
            {/each}
          </div>
        </div>

        <!-- Charts - Right Column (Desktop Only) -->
        <div class="hidden lg:block lg:col-span-1">
          <div class="sticky top-4 space-y-6">
            <FactCounter {statements} />
            <!-- <PopularTopics {statements} /> -->
          </div>
        </div>
      </div>
    </div>
  {/if}

  {#if audioSource.type === 'microphone'}
    <!-- Pause/Play Button -->
    <div class="fixed bottom-8 left-1/2 -translate-x-1/2 z-50">
      <button
        onclick={() => {
          sessionState == 'running' ? pause() : resume();
        }}
        class="w-16 h-16 rounded-full bg-app-primary flex items-center justify-center shadow-lg hover:scale-105 transition-transform active:scale-95"
        aria-label={sessionState == 'running'
          ? 'Pause recording'
          : 'Resume recording'}
      >
        {#if sessionState == 'running'}
          <!-- Pause Icon (Two Bars) -->
          <svg
            class="w-8 h-8 text-black"
            fill="currentColor"
            viewBox="0 0 24 24"
          >
            <path d="M6 4h4v16H6V4zm8 0h4v16h-4V4z" />
          </svg>
        {:else if sessionState == 'paused'}
          <!-- Play Icon (Triangle) -->
          <svg
            class="w-8 h-8 text-black ml-1"
            fill="currentColor"
            viewBox="0 0 24 24"
          >
            <path d="M8 5v14l11-7z" />
          </svg>
        {:else}
          <!-- Loading icon -->
          <svg
            class="w-8 h-8 text-black animate-spin"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke-width="4"
            ></circle>
            <path
              class="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            ></path>
          </svg>
        {/if}
      </button>
    </div>
  {/if}
</main>
