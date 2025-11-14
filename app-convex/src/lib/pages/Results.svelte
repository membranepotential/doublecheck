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
  import FactCounter from '$lib/components/FactCounter.svelte';
  import LoadingAnimation from '$lib/components/LoadingAnimation.svelte';
  import ShareDialog from '$lib/components/modals/ShareDialog.svelte';
  import EndSessionDialog from '$lib/components/modals/EndSessionDialog.svelte';
  import ResultRow from '$lib/components/ResultRow.svelte';
  import SessionTopNavbar from '$lib/components/SessionTopNavbar.svelte';
  import StatementDetailView from '$lib/components/StatementDetailView.svelte';
  import WakeLock from '$lib/components/WakeLock.svelte';

  const client = useConvexClient();

  interface Props {
    sessionId: Id<'sessions'>;
    audioSource: AudioSourceSelection;
    onReady?: () => void;
    exit: () => void;
    onInsufficientCredits?: (required?: number) => void;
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
  let suspendable = $state(false);
  let audioSessionHandler = $state<AudioSessionHandler>();

  // Share dialog for statements
  let shareDialog: ShareDialog;
  let currentShareStatement = $state<any>(null);

  // End session dialog
  let endSessionDialog: EndSessionDialog;

  // Statement detail view
  let selectedStatement = $state<any>(null);

  function openShareDialog(statement: any) {
    currentShareStatement = statement;
    shareDialog.open();
  }

  function openStatementDetail(statement: any) {
    selectedStatement = statement;
  }

  function closeStatementDetail() {
    selectedStatement = null;
  }

  function handleEndSession() {
    endSessionDialog.open();
  }

  function confirmEndSession() {
    exit();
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
        playbackSpeed: audioSource.playbackSpeed ?? 1.0,
      });
    } catch (error: any) {
      console.error('Failed to resume session:', error);
      sessionState = 'paused';

      // Check if error is a ConvexError about insufficient credits
      if (error.data?.message === 'Insufficient credits') {
        onInsufficientCredits?.();
      }
    }
  }

  // Call onReady immediately when the component is mounted and session data is available
  let hasCalledOnReady = $state(false);
  $effect(() => {
    if (session && onReady && !hasCalledOnReady) {
      hasCalledOnReady = true;
      // Small delay to ensure the component is fully rendered
      setTimeout(() => {
        onReady?.();
      }, 50);
    }
  });
</script>

<WakeLock enabled={sessionState == 'running'} />

<AudioSessionHandler
  {audioSource}
  {websocket}
  {waveform}
  {onReady}
  bind:suspendable
  bind:this={audioSessionHandler}
/>

<!-- Session Top Navbar -->
<SessionTopNavbar
  {sessionState}
  duration={session?.duration}
  bind:waveform
  onPause={pause}
  onResume={resume}
  onEndSession={handleEndSession}
/>

{#if sessionState == 'running'}
  <CaptionTicker {sessionId} />
{/if}

<main class="flex-1 flex h-screen">
  {#if !statements.length}
    <!-- Empty State with Loading Animation -->
    <div class="flex-1 flex flex-col items-center justify-center p-6 bg-app-bg">
      <!-- Loading Animation -->
      <LoadingAnimation />
    </div>
  {:else}
    <!-- Split Layout: Statements (Left) + Details (Right) -->
    <div class="flex w-full h-full">
      <!-- Left Panel: Statements List (40% width) -->
      <div class="w-2/5 border-r border-gray-600 flex flex-col">
        <div class="p-4 border-b border-gray-600">
          <h2 class="text-lg font-medium text-white font-afacad">
            Found Statements ({statements.length})
          </h2>
        </div>
        <div class="flex-1 overflow-y-auto p-4 space-y-3">
          {#each statements as statement (statement._id)}
            <div
              class="transition-all duration-300 ease-out"
              animate:flip={{ duration: 500, easing: quintOut }}
              in:fly={{ y: -20, duration: 400, easing: quintOut }}
            >
              <button
                class="w-full text-left p-4 bg-[#191919] hover:bg-[#1f1f1f] border border-gray-700 hover:border-gray-600 rounded-lg transition-all cursor-pointer"
                class:!border-app-primary={selectedStatement?._id ===
                  statement._id}
                class:!bg-[#1f1f1f]={selectedStatement?._id === statement._id}
                onclick={() => openStatementDetail(statement)}
              >
                <ResultRow
                  {statement}
                  onShareClick={openShareDialog}
                  onStatementClick={() => {}}
                  compact={true}
                />
              </button>
            </div>
          {/each}
        </div>
      </div>

      <!-- Right Panel: Statement Details (60% width) -->
      <div class="w-3/5 flex flex-col">
        {#if selectedStatement}
          <div class="p-4 border-b border-gray-600">
            <h2 class="text-lg font-medium text-white font-afacad">
              Statement Details
            </h2>
          </div>
          <div class="flex-1 overflow-y-auto">
            <StatementDetailView
              statement={selectedStatement}
              {sessionId}
              onClose={closeStatementDetail}
              inline={true}
            />
          </div>
        {:else}
          <!-- Empty State for Details Panel -->
          <div
            class="flex-1 flex flex-col items-center justify-center p-8 text-center"
          >
            <div
              class="w-16 h-16 bg-gray-800 rounded-full flex items-center justify-center mb-4"
            >
              <svg
                class="w-8 h-8 text-gray-500"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                ></path>
              </svg>
            </div>
            <h3 class="text-lg font-medium text-white mb-2 font-afacad">
              Select a Statement
            </h3>
            <p class="text-[#d2d2d2] font-afacad">
              Click on any statement from the list to see its details, summary,
              and sources.
            </p>
          </div>
        {/if}
      </div>
    </div>
  {/if}
</main>

<!-- Share Dialog -->
<ShareDialog bind:this={shareDialog} statement={currentShareStatement} />

<!-- End Session Dialog -->
<EndSessionDialog bind:this={endSessionDialog} onConfirm={confirmEndSession} />
