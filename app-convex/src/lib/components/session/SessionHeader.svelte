<script lang="ts">
  import AudioWaveform from './AudioWaveform.svelte';
  import ExitSessionButton from './ExitSessionButton.svelte';

  type SessionState =
    | 'loading'
    | 'resuming'
    | 'running'
    | 'suspending'
    | 'paused'
    | 'completed';

  interface Props {
    sessionState: SessionState;
    waveform?: AudioWaveform;
    showControls: boolean;
    enablePause?: boolean;
    onPause?: () => void;
    onResume?: () => void;
  }

  let {
    sessionState,
    waveform = $bindable(),
    showControls,
    enablePause = true,
    onPause,
    onResume,
  }: Props = $props();

  let disabled = $derived(
    ['loading', 'suspending', 'resuming', 'completed'].includes(sessionState),
  );

  function handlePlayPause() {
    if (enablePause) {
      if (sessionState === 'running') {
        onPause?.();
      } else if (sessionState === 'paused') {
        onResume?.();
      }
    }
  }
</script>

<!-- Center: Session Controls -->
{#if showControls}
  <div class="h-full flex-1 flex items-center justify-center gap-3">
    {#if enablePause}
      <!-- Play/Pause Button -->
      <button
        onclick={handlePlayPause}
        {disabled}
        class="flex items-center justify-center w-10 h-10 hover:bg-offwhite rounded-full bg-white cursor-pointer hover:bg-app-primary/90 disabled:bg-gray-600 disabled:cursor-not-allowed transition-colors duration-200"
        aria-label={sessionState === 'running'
          ? 'Pause session'
          : 'Resume session'}
      >
        {#if sessionState === 'running'}
          <!-- Pause Icon -->
          <svg
            class="w-5 h-5 text-black"
            fill="currentColor"
            viewBox="0 0 24 24"
          >
            <path d="M6 4h4v16H6V4zm8 0h4v16h-4V4z" />
          </svg>
        {:else if sessionState === 'paused'}
          <!-- Play Icon -->
          <svg
            class="w-7 h-7 text-black"
            fill="currentColor"
            viewBox="0 0 24 24"
          >
            <path d="M8 5v14l11-7z" />
          </svg>
        {:else if sessionState === 'loading' || sessionState === 'resuming' || sessionState === 'suspending'}
          <!-- Loading Spinner -->
          <div
            class="w-5 h-5 border-2 border-black border-t-transparent rounded-full animate-spin"
          ></div>
        {:else}
          <!-- Default Play Icon for other states -->
          <svg
            class="w-7 h-7 text-black"
            fill="currentColor"
            viewBox="0 0 24 24"
          >
            <path d="M8 5v14l11-7z" />
          </svg>
        {/if}
      </button>
      <div class="w-28 text-left">
        {#if sessionState === 'running'}
          <span class="text-red-400">Capturing...</span>
        {:else}
          <span class="opacity-25">Capturing</span>
        {/if}
      </div>
    {/if}

    <!-- Audio Waveform (only when running) -->
    {#if sessionState === 'running'}
      <div class="h-full flex items-center">
        <AudioWaveform barCount={5} bind:this={waveform} />
      </div>
    {/if}
  </div>
{/if}

<!-- Right: End Session Button -->
<div class="flex items-center ml-auto">
  <ExitSessionButton />
</div>
