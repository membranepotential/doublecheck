<script lang="ts">
  import AudioWaveform from './AudioWaveform.svelte';
  import ElapsedTimeClock from './ElapsedTimeClock.svelte';

  type SessionState =
    | 'loading'
    | 'resuming'
    | 'running'
    | 'suspending'
    | 'paused'
    | 'waiting'
    | 'transcribing'
    | 'completed';

  interface Props {
    sessionState: SessionState;
    duration?: {
      elapsed: number;
      runningSince?: number;
    };
    waveform?: AudioWaveform;
    enablePause?: boolean;
    onPause?: () => void;
    onResume?: () => void;
    onEndSession?: () => void;
  }

  let {
    sessionState,
    duration,
    waveform = $bindable(),
    enablePause = true,
    onPause,
    onResume,
    onEndSession,
  }: Props = $props();

  let disabled = $derived(
    [
      'loading',
      'suspending',
      'resuming',
      'waiting',
      'transcribing',
      'completed',
    ].includes(sessionState),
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
<div class="flex-1 flex items-center justify-center gap-3">
  <div class="w-28 text-right">
    {#if sessionState === 'running'}
      <span class="opacity-25">Stand by</span>
    {:else}
      <span>Stand by</span>
    {/if}
  </div>

  {#if enablePause}
    <!-- Play/Pause Button -->
    <button
      onclick={handlePlayPause}
      {disabled}
      class="flex items-center justify-center w-10 h-10 hover:bg-stone-300 rounded-full bg-app-primary hover:bg-app-primary/90 disabled:bg-gray-600 disabled:cursor-not-allowed transition-colors"
      aria-label={sessionState === 'running'
        ? 'Pause session'
        : 'Resume session'}
    >
      {#if sessionState === 'running'}
        <!-- Pause Icon -->
        <svg class="w-5 h-5 text-black" fill="currentColor" viewBox="0 0 24 24">
          <path d="M6 4h4v16H6V4zm8 0h4v16h-4V4z" />
        </svg>
      {:else if sessionState === 'paused'}
        <!-- Play Icon -->
        <svg class="w-7 h-7 text-black" fill="currentColor" viewBox="0 0 24 24">
          <path d="M8 5v14l11-7z" />
        </svg>
      {:else if sessionState === 'loading' || sessionState === 'resuming' || sessionState === 'suspending'}
        <!-- Loading Spinner -->
        <div
          class="w-5 h-5 border-2 border-black border-t-transparent rounded-full animate-spin"
        ></div>
      {:else}
        <!-- Default Play Icon for other states -->
        <svg class="w-7 h-7 text-black" fill="currentColor" viewBox="0 0 24 24">
          <path d="M8 5v14l11-7z" />
        </svg>
      {/if}
    </button>
    <div class="w-28 text-left">
      {#if sessionState === 'running'}
        <span class="text-red-400">Capturing...</span>
      {:else}
        <span class="opacity-15">Capturing</span>
      {/if}
    </div>
  {/if}

  <!-- Audio Waveform (only when running) -->
  {#if sessionState === 'running'}
    <div class="flex items-center">
      <AudioWaveform barCount={5} bind:this={waveform} />
    </div>
  {/if}
</div>

<!-- Right: End Session Button -->
<div class="flex items-center justify-end">
  <button
    onclick={onEndSession}
    class="h-10 flex items-center gap-2 px-2 text-[#d2d2d2] hover:text-gray-600 border border-gray-600 hover:border-gray-500 bg-white text-gray-900 rounded-lg transition-colors"
  >
    <span class="font-family-outfit text-xs leading-3.5">End Session</span>
    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path
        stroke-linecap="round"
        stroke-linejoin="round"
        stroke-width="2"
        d="M6 18L18 6M6 6l12 12"
      ></path>
    </svg>
  </button>
</div>
