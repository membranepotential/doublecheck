<script lang="ts">
  import { goto } from '$app/navigation';
  import { resolve } from '$app/paths';

  import { page } from '$app/state';
  import type { Id } from '$convex/_generated/dataModel';
  import { useDoubleCheckClient } from '$lib/client.svelte';
  import Header from '$lib/components/Header.svelte';
  import AudioSessionHandler from '$lib/components/session/AudioSessionHandler.svelte';
  import AudioWaveform from '$lib/components/session/AudioWaveform.svelte';
  import CaptionTicker from '$lib/components/session/CaptionTicker.svelte';
  import LoadingAnimation from '$lib/components/session/LoadingAnimation.svelte';
  import SessionRunHeader from '$lib/components/session/SessionRunHeader.svelte';
  import SessionViewHeader from '$lib/components/session/SessionViewHeader.svelte';
  import StatementList from '$lib/components/session/StatementList.svelte';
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
    if (audioSource) {
      client
        .startTranscription(sessionId, audioSource.playbackSpeed)
        .catch((error) => {
          console.error('Failed to start transcription on load:', error);
        });
    }
  });

  const statements = $derived(session?.statements ?? []);
  let sessionState = $derived<
    'loading' | 'resuming' | 'running' | 'suspending' | 'paused' | 'completed'
  >(session?.state ?? 'loading');

  let waveform = $state<AudioWaveform>();
  let suspendable = $state(false);
  let audioSessionHandler = $state<AudioSessionHandler>();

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

  async function handleEndSession() {
    const result = await modals.open('endSession');
    if (result?.confirmed) {
      await goto(resolve('/(user)/dashboard'));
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

<!-- Top Header Bar -->
<Header fixed={true}>
  {#if audioSource}
    <SessionRunHeader
      {sessionState}
      bind:waveform
      enablePause={suspendable}
      onPause={pause}
      onResume={resume}
      onEndSession={handleEndSession}
    />
  {:else}
    <SessionViewHeader onEndSession={handleEndSession} />
  {/if}
</Header>

<!-- Components that are active during recording -->
{#if audioSource}
  <WakeLock enabled={sessionState == 'running'} />
  <AudioSessionHandler
    {audioSource}
    websocket={session?.websocket}
    {waveform}
    bind:suspendable
    bind:this={audioSessionHandler}
  />

  {#if sessionState == 'running'}
    <CaptionTicker {sessionId} />
  {/if}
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
      <LoadingAnimation />
    </div>
  {:else}
    <StatementList {statements} />
  {/if}
</main>
