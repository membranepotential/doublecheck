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
  import SessionHeader from '$lib/components/session/SessionHeader.svelte';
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
  const websocket = $derived(session?.websocket);

  const config = $derived(page.state?.config);
  const audioSource = $derived(config?.audioSource);

  async function startTranscription({
    leaveOnError = false,
  }: {
    leaveOnError?: boolean;
  } = {}) {
    if (!audioSource) {
      console.error('No audio source available to start transcription');
      return;
    }

    try {
      await client.startTranscription(sessionId, audioSource.playbackSpeed);
    } catch (error) {
      console.error('Failed to start transcription:', error);

      if (leaveOnError) {
        await goto(resolve('/(user)/dashboard'));
      }

      // Check if error is a ConvexError about insufficient credits
      if (
        error instanceof ConvexError &&
        error.data === 'Insufficient credits'
      ) {
        await modals.open('insufficientCredits');
      }
    }
  }

  // If config is set, start transcription
  $effect(() => {
    if (audioSource) {
      startTranscription({ leaveOnError: true });
    }
  });

  // If config is set but websocket url blank,
  // check balance and show insufficient credits modal if appropriate
  $effect(() => {
    if (audioSource && !websocket) {
      if (client.balance <= 0) {
        modals.open('insufficientCredits');
      }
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
      await startTranscription();
    } catch (error) {
      console.error('Failed to resume session:', error);
      sessionState = 'paused';
    }
  }
</script>

<!-- Top Header Bar -->
<Header fixed={true}>
  <SessionHeader
    {sessionState}
    bind:waveform
    showControls={Boolean(audioSource)}
    enablePause={suspendable}
    onPause={pause}
    onResume={resume}
  />
</Header>

<!-- Components that are active during recording -->
{#if audioSource}
  <WakeLock enabled={sessionState == 'running'} />
  <AudioSessionHandler
    {audioSource}
    {websocket}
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
