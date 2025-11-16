<script lang="ts">
  import { useConvexClient, useQuery } from 'convex-svelte';
  import { flip } from 'svelte/animate';
  import { quintOut } from 'svelte/easing';
  import { fly } from 'svelte/transition';

  import { api } from '$convex/_generated/api.js';
  import type { Id } from '$convex/_generated/dataModel.js';

  import AudioSessionHandler from '$lib/components/AudioSessionHandler.svelte';
  import type { AudioSourceSelection } from '$lib/components/AudioSourceChooser.svelte';
  import AudioWaveform from '$lib/components/AudioWaveform.svelte';
  import CaptionTicker from '$lib/components/CaptionTicker.svelte';
  import ElapsedTimeClock from '$lib/components/ElapsedTimeClock.svelte';
  import FactCounter from '$lib/components/FactCounter.svelte';
  import LoadingAnimation from '$lib/components/LoadingAnimation.svelte';
  import ShareDialog from '$lib/components/modals/ShareDialog.svelte';
  import ResultRow from '$lib/components/ResultRow.svelte';
  import SessionControlButton from '$lib/components/SessionControlButton.svelte';
  import StatementDetailView from '$lib/components/StatementDetailView.svelte';
  import WakeLock from '$lib/components/WakeLock.svelte';

  const client = useConvexClient();

  interface Props {
    sessionId: Id<'sessions'>;
    audioSource: AudioSourceSelection;
    onReady?: () => void;
    exit: () => void;
    onInsufficientCredits?: (required: number) => void;
  }

  let { sessionId, audioSource, onReady, exit, onInsufficientCredits }: Props =
    $props();

  const sessionQuery = useQuery(api.session.view, () => ({ sessionId }));
  const session = $derived(sessionQuery?.data);

  const websocket = $derived(session?.websocket);
  const statements = $derived(session?.statements ?? []);
  let sessionState = $derived<
    | 'loading'
    | 'resuming'
    | 'running'
    | 'suspending'
    | 'paused'
    | 'waiting'
    | 'transcribing'
    | 'completed'
  >(session?.state ?? 'loading');

  let waveform = $state<AudioWaveform>();
  let audioSessionHandler = $state<AudioSessionHandler>();

  // Share dialog for statements
  let shareDialog: ShareDialog;
  let currentShareStatement = $state<any>(null);

  // Statement detail view
  let selectedStatement = $state<any>(null);
  let showStatementDetail = $state(false);

  function openShareDialog(statement: any) {
    currentShareStatement = statement;
    shareDialog.open();
  }

  function openStatementDetail(statement: any) {
    selectedStatement = statement;
    showStatementDetail = true;
  }

  function closeStatementDetail() {
    showStatementDetail = false;
    selectedStatement = null;
  }

  // TODO: Ensure that pause/resume doesnt have a race condition

  async function pause() {
    sessionState = 'suspending';
    audioSessionHandler?.suspend();
  }

  export async function resume() {
    try {
      sessionState = 'resuming';
      await client.mutation(api.transcribe.live.create, {
        sessionId,
        playbackSpeed: audioSessionHandler?.getPlaybackSpeed() ?? 1,
      });
    } catch (error: any) {
      console.error('Failed to resume session:', error);
      sessionState = 'paused';

      // Check if error is a ConvexError about insufficient credits
      if (error.data?.message === 'Insufficient credits') {
        onInsufficientCredits?.(1);
      }
    }
  }
</script>

<WakeLock enabled={sessionState == 'running'} />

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
                <ResultRow
                  {statement}
                  onShareClick={openShareDialog}
                  onStatementClick={openStatementDetail}
                />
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

  {#if session?.sourceType === 'live'}
    <SessionControlButton {sessionState} onPause={pause} onResume={resume} />
  {/if}
</main>

{#if session?.sourceType === 'live'}
  <AudioSessionHandler
    {audioSource}
    {websocket}
    {waveform}
    {onReady}
    bind:this={audioSessionHandler}
  />
{/if}

<!-- Share Dialog -->
<ShareDialog bind:this={shareDialog} statement={currentShareStatement} />

<!-- Statement Detail View -->
{#if showStatementDetail && selectedStatement}
  <StatementDetailView
    statement={selectedStatement}
    {sessionId}
    onClose={closeStatementDetail}
  />
{/if}
