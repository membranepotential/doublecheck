<script lang="ts">
  import { goto } from '$app/navigation';
  import { resolve } from '$app/paths';
  import { flip } from 'svelte/animate';
  import { quintOut } from 'svelte/easing';
  import { fly } from 'svelte/transition';

  import { page } from '$app/state';
  import type { Id } from '$convex/_generated/dataModel';
  import type { Statement } from '$convex/statement';
  import { useDoubleCheckClient } from '$lib/client.svelte';
  import Header from '$lib/components/Header.svelte';
  import AudioSessionHandler from '$lib/components/session/AudioSessionHandler.svelte';
  import AudioWaveform from '$lib/components/session/AudioWaveform.svelte';
  import CaptionTicker from '$lib/components/session/CaptionTicker.svelte';
  import LoadingAnimation from '$lib/components/session/LoadingAnimation.svelte';
  import ResultRow from '$lib/components/session/ResultRow.svelte';
  import SessionHeaderActions from '$lib/components/session/SessionHeaderActions.svelte';
  import StatementDetailPanel from '$lib/components/session/StatementDetailPanel.svelte';
  import StatementDetailSheet from '$lib/components/session/StatementDetailSheet.svelte';
  import WakeLock from '$lib/components/session/WakeLock.svelte';
  import { modals } from '$lib/modals.svelte';

  import { ConvexError } from 'convex/values';
  import { type PageProps } from './$types';

  const client = useDoubleCheckClient();

  let { params }: PageProps = $props();

  const sessionId = $derived(params.session as Id<'sessions'>);
  const sessionQuery = client.viewSession(() => sessionId);
  const session = $derived(sessionQuery?.data);

  const config = $derived(page.state?.config);
  const audioSource = $derived(config?.audioSource);

  // If config is set, start transcription
  $effect(() => {
    if (config) {
      client
        .startTranscription(sessionId, config.audioSource.playbackSpeed)
        .catch((error) => {
          console.error('Failed to start transcription on load:', error);
        });
    }
  });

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

  // Statement detail view
  let selectedStatement = $state<Statement | null>(null);
  let statementSheet = $state<StatementDetailSheet>();

  function openStatementDetail(statement: Statement) {
    selectedStatement = statement;
    statementSheet?.open();
  }

  function closeStatementDetail() {
    selectedStatement = null;
  }

  async function handleEndSession() {
    const result = await modals.open('endSession');
    if (result?.confirmed) {
      await goto(resolve('/(user)/dashboard'));
    }
  }

  async function pause() {
    sessionState = 'suspending';
    audioSessionHandler?.suspend();
  }

  export async function resume() {
    if (!audioSource) {
      console.error('No audio source available to resume session');
      return;
    }

    try {
      sessionState = 'resuming';
      await client.startTranscription(sessionId, audioSource.playbackSpeed);
    } catch (error) {
      console.error('Failed to resume session:', error);
      sessionState = 'paused';

      // Check if error is a ConvexError about insufficient credits
      if (error instanceof ConvexError) {
        if (error.data?.message === 'Insufficient credits') {
          onInsufficientCredits?.();
        }
      }
    }
  }

  async function onInsufficientCredits() {
    // TODO: Pass actual available credits
    const result = await modals.open('insufficientCredits', {
      availableCredits: 0,
    });

    if (result?.action === 'redeem') {
      await modals.open('redeemCredits');
    }
  }
</script>

<WakeLock enabled={sessionState == 'running'} />

{#if audioSource}
  <AudioSessionHandler
    {audioSource}
    {websocket}
    {waveform}
    bind:suspendable
    bind:this={audioSessionHandler}
  />
{/if}

<!-- Session Top Navbar (Fixed) -->
<Header fixed={true}>
  <SessionHeaderActions
    {sessionState}
    duration={session?.duration}
    bind:waveform
    enablePause={suspendable}
    onPause={pause}
    onResume={resume}
    onEndSession={handleEndSession}
  />
</Header>

{#if sessionState == 'running'}
  <CaptionTicker {sessionId} />
{/if}

<!-- Main content with padding for fixed navbar (+ caption ticker when running) -->
<main
  class="flex-1 flex h-screen"
  class:pt-[67px]={sessionState !== 'running'}
  class:pt-[108px]={sessionState === 'running'}
>
  {#if !statements.length}
    <!-- Empty State with Loading Animation -->
    <div class="flex-1 flex flex-col items-center justify-center p-6 bg-app-bg">
      <!-- Loading Animation -->
      <LoadingAnimation />
    </div>
  {:else}
    <!-- Split Layout: Statements (Left) + Details (Right) -->
    <div class="flex w-full h-full md:border-t border-app-border">
      <!-- Left Panel: Statements List (40% width) -->
      <div class="w-full md:w-2/5 md:border-r border-app-border flex flex-col">
        <!-- Header: scrolls on mobile, fixed on desktop -->
        <div class="hidden md:block p-4 border-b border-app-border">
          <h2 class="text-lg font-medium text-white font-afacad">
            Found Statements ({statements.length})
          </h2>
        </div>

        <!-- Scrollable content -->
        <div class="flex-1 overflow-y-auto">
          <!-- Header visible only on mobile (scrolls with content) -->
          <div class="md:hidden p-4 border-b border-app-border">
            <h2 class="text-lg font-medium text-white font-afacad">
              Found Statements ({statements.length})
            </h2>
          </div>
          <div class="p-4 space-y-3">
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
                  <ResultRow {statement} />
                </button>
              </div>
            {/each}
          </div>
        </div>
      </div>

      <!-- Right Panel: Statement Details (60% width) -->
      <div class="hidden md:flex md:w-3/5 flex-col">
        {#if selectedStatement}
          <div class="p-4 border-b border-gray-600">
            <h2 class="text-lg font-medium text-white font-afacad">
              Statement Details
            </h2>
          </div>
          <div class="flex-1 overflow-y-auto">
            <StatementDetailPanel statement={selectedStatement} />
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

    <!-- Mobile View: Statement Detail Overlay -->
    <div class="md:hidden">
      <StatementDetailSheet
        bind:this={statementSheet}
        statement={selectedStatement}
        onClose={closeStatementDetail}
      />
    </div>
  {/if}
</main>
