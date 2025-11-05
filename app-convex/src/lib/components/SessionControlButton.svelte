<script lang="ts">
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
    onPause: () => void;
    onResume: () => void;
  }

  let { sessionState, onPause, onResume }: Props = $props();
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
  const ariaLabelMap = {
    loading: 'Loading',
    resuming: 'Resuming recording',
    running: 'Pause recording',
    suspending: 'Suspending recording',
    paused: 'Resume recording',
    waiting: 'Waiting for transcription',
    transcribing: 'Transcribing',
    completed: 'Session completed',
  };

  function onclick() {
    if (sessionState === 'running') {
      onPause();
    } else if (sessionState === 'paused') {
      onResume();
    }
  }
</script>

<!-- Pause/Play Button -->
<div class="fixed bottom-8 left-1/2 -translate-x-1/2 z-50">
  <button
    {onclick}
    {disabled}
    class="w-16 h-16 rounded-full bg-app-primary flex items-center justify-center shadow-lg hover:scale-105 transition-transform active:scale-95"
    aria-label={ariaLabelMap[sessionState]}
  >
    {#if sessionState === 'running' || sessionState === 'resuming'}
      <!-- Pause Icon (Two Bars) -->
      <svg class="w-8 h-8 text-black" fill="currentColor" viewBox="0 0 24 24">
        <path d="M6 4h4v16H6V4zm8 0h4v16h-4V4z" />
      </svg>
    {:else if sessionState === 'paused' || sessionState === 'suspending'}
      <!-- Play Icon (Triangle) -->
      <svg
        class="w-8 h-8 text-black ml-1"
        fill="currentColor"
        viewBox="0 0 24 24"
      >
        <path d="M8 5v14l11-7z" />
      </svg>
    {:else if sessionState === 'loading'}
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
