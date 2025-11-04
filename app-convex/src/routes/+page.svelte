<script lang="ts">
  import { goto } from '$app/navigation';
  import { page } from '$app/state';
  import { useConvexClient, useQuery } from 'convex-svelte';

  import { api } from '$convex/_generated/api.js';
  import type { Id } from '$convex/_generated/dataModel.js';

  import AuthModal from '$lib/components/modals/AuthModal.svelte';
  import type { AudioSourceSelection } from '$lib/components/AudioSourceChooser.svelte';
  import Sidebar from '$lib/components/Sidebar.svelte';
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
  let signInCallback = $state<(() => void) | undefined>(undefined);
  let isSidebarExpanded = $state(false);
  const sidebarMargin = $derived(
    isSidebarExpanded ? 'md:ml-80' : 'ml-0 md:ml-12',
  );

  const currentUserResponse = useQuery(api.auth.getCurrentUser, {});
  let currentUser = $derived(
    currentUserResponse.data ?? data.currentUser ?? null,
  );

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

  async function launchSession() {
    if (audioSource.type === 'file' && !audioSource.file) {
      console.error('Select an audio file before launching the session.');
      return;
    }

    isLaunching = true;

    try {
      const sessionId = await client.mutation(api.session.create, {});
      await client.mutation(api.transcription.create, { sessionId });

      // Add session ID to URL
      const url = new URL(window.location.href);
      url.searchParams.set('session', sessionId);
      await goto(url.pathname + url.search, { replaceState: false });
    } catch (error) {
      console.error('Failed to create session:', error);
      isLaunching = false;
      return;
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
</script>

<Sidebar
  {currentUser}
  bind:isExpanded={isSidebarExpanded}
  onSessionSelect={handleSessionSelect}
  onAuthClick={openAuthModal}
/>

<AuthModal bind:this={authModal} {currentUser} onSignIn={signInCallback} />

<div class="transition-all duration-300 {sidebarMargin}">
  {#if !sessionId}
    <Home bind:audioSource dim={isLaunching} onStart={handleStart} />
  {:else}
    <Results
      {sessionId}
      {audioSource}
      onReady={sessionReady}
      exit={exitSession}
    />
  {/if}
</div>
