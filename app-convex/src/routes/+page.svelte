<script lang="ts">
  import { goto } from '$app/navigation';
  import { page } from '$app/state';
  import { useConvexClient, useQuery } from 'convex-svelte';

  import { api } from '$convex/_generated/api.js';
  import type { Id } from '$convex/_generated/dataModel.js';

  import type { AudioSourceSelection } from '$lib/components/AudioSourceChooser.svelte';
  import AuthModal from '$lib/components/modals/AuthModal.svelte';
  import InsufficientCreditsModal from '$lib/components/modals/InsufficientCreditsModal.svelte';
  import RedeemCreditsModal from '$lib/components/modals/RedeemCreditsModal.svelte';
  import Sidebar from '$lib/components/Sidebar.svelte';
  import { fetcher } from '$lib/fetcher';
  import Home from '$lib/pages/Home.svelte';
  import Results from '$lib/pages/Results.svelte';
  import { type PageProps } from './$types';

  const client = useConvexClient();

  let { data }: PageProps = $props();

  let sessionId = $derived<Id<'sessions'> | null>(
    page.url.searchParams.get('session') as Id<'sessions'> | null,
  );

  let audioSource = $state<AudioSourceSelection>({ type: 'microphone' });
  let isLaunching = $state(false);

  let authModal: AuthModal;
  let insufficientCreditsModal: InsufficientCreditsModal;
  let redeemCreditsModal: RedeemCreditsModal;
  let signInCallback = $state<(() => void) | undefined>(undefined);
  let isSidebarExpanded = $state(false);
  const sidebarMargin = $derived(
    isSidebarExpanded ? 'md:ml-80' : 'ml-0 md:ml-12',
  );

  let requiredCredits = $state(0);
  let sessionType = $derived<'live' | 'recording'>(
    audioSource.type === 'microphone' ? 'live' : 'recording',
  );

  const currentUserResponse = useQuery(api.auth.getCurrentUser, {});
  let currentUser = $derived(
    currentUserResponse.data ?? data.currentUser ?? null,
  );

  const balanceResponse = useQuery(api.credit.balance, {});
  let balance = $derived(balanceResponse?.data ?? null);

  function openAuthModal() {
    authModal.open();
  }

  function handleStart() {
    if (!currentUser) {
      signInCallback = () => {
        const interval = setInterval(() => {
          if (currentUser) {
            clearInterval(interval);
            signInCallback = undefined;
            launchSession();
          }
        }, 200);
      };

      openAuthModal();
    } else {
      launchSession();
    }
  }

  async function launchFileSession() {
    if (audioSource.type !== 'file' || !audioSource.file) {
      throw new Error('Select an audio file before launching the session.');
    }

    // Upload file to get audio duration
    const formData = new FormData();
    formData.append('audio', audioSource.file);
    const xhr = await fetcher('/api/upload', {
      method: 'POST',
      body: formData,
      onUploadProgress: ({ loaded, total }) => {
        const progress = total ? (loaded / total) * 100 : 0;
        console.log(`Upload progress: ${progress}%`);
      },
    });

    const {
      audio_url: audioUrl,
      audio_metadata: { audio_duration: audioDurationSeconds },
    } = JSON.parse(xhr.response);

    const sessionId = await client.mutation(api.session.create, {
      sourceType: 'recording',
    });

    await client.mutation(api.transcribe.recording.create, {
      sessionId,
      audioUrl,
      audioDurationSeconds,
    });

    return sessionId;
  }

  async function launchLiveSession() {
    if (audioSource.type !== 'microphone') {
      throw new Error(
        'Select microphone as audio source before launching live session.',
      );
    }

    const sessionId = await client.mutation(api.session.create, {
      sourceType: 'live',
    });

    await client.mutation(api.transcribe.live.create, { sessionId });

    return sessionId;
  }

  async function launchSession() {
    isLaunching = true;

    try {
      const sessionId =
        audioSource.type === 'file'
          ? await launchFileSession()
          : await launchLiveSession();

      // Add session ID to URL
      const url = new URL(window.location.href);
      url.searchParams.set('session', sessionId);
      await goto(url.pathname + url.search, { replaceState: false });
    } catch (error: any) {
      console.error('Failed to create session:', error);
      isLaunching = false;

      // Check if error is a ConvexError about insufficient credits
      if (error.data?.message === 'Insufficient credits') {
        requiredCredits = error.data.required ?? 1;
        insufficientCreditsModal.open();
      }
    }
  }

  function sessionReady() {
    isLaunching = false;
  }

  function handleSessionSelect(sessionId: Id<'sessions'>) {
    // Add session ID to URL
    const url = new URL(window.location.href);
    url.searchParams.set('session', sessionId);
    goto(url.pathname + url.search, { replaceState: false });
  }

  function exitSession() {
    isLaunching = false;

    // Clear session ID from URL
    const url = new URL(window.location.href);
    url.searchParams.delete('session');
    goto(url.pathname + url.search, { replaceState: false });
  }

  function openRedeemCreditsModal() {
    redeemCreditsModal.open();
  }

  function onInsufficientCredits(required: number) {
    requiredCredits = required;
    insufficientCreditsModal.open();
  }
</script>

<Sidebar
  {currentUser}
  bind:isExpanded={isSidebarExpanded}
  onSessionSelect={handleSessionSelect}
  onAuthClick={openAuthModal}
/>

<AuthModal bind:this={authModal} {currentUser} onSignIn={signInCallback} />

<InsufficientCreditsModal
  bind:this={insufficientCreditsModal}
  availableCredits={balance ?? 0}
  {requiredCredits}
  {sessionType}
  onRedeemCredits={openRedeemCreditsModal}
/>

<RedeemCreditsModal bind:this={redeemCreditsModal} />

<div class="transition-all duration-300 {sidebarMargin}">
  {#if !sessionId}
    <Home bind:audioSource dim={isLaunching} onStart={handleStart} />
  {:else}
    <Results
      {sessionId}
      {audioSource}
      onReady={sessionReady}
      exit={exitSession}
      {onInsufficientCredits}
    />
  {/if}
</div>
