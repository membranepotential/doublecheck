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
  import FullScreenLoader from '$lib/components/FullScreenLoader.svelte';
  import Home from '$lib/pages/Home.svelte';
  import Results from '$lib/pages/Results.svelte';
  import { type PageProps } from './$types';

  const client = useConvexClient();

  let { data }: PageProps = $props();

  let sessionId = $derived<Id<'sessions'> | null>(
    page.url.searchParams.get('session') as Id<'sessions'> | null,
  );

  // Debug session ID changes
  $effect(() => {
    console.log('📍 URL changed - sessionId:', sessionId);
    console.log('📍 Current URL:', window.location.href);
    console.log(
      '📍 Will show:',
      sessionId ? 'Results component' : 'Home component',
    );
  });

  // Handle wizard parameters from dashboard
  let isNewSessionFromWizard = $derived(
    page.url.searchParams.get('new-session') === 'true',
  );
  let wizardAudioSource = $derived(
    page.url.searchParams.get('audio-source') as 'microphone' | 'file' | null,
  );
  let wizardScenario = $derived(page.url.searchParams.get('scenario'));

  // Initialize audio source - prioritize wizard selection if available
  let audioSource = $state<AudioSourceSelection>({ type: 'microphone' });

  // Audio source is managed by the auto-launch effect below
  let isLaunching = $state(false);
  let isTransitioning = $state(false);
  let loaderMessage = $state('Loading...');

  let authModal: AuthModal;
  let insufficientCreditsModal: InsufficientCreditsModal;
  let redeemCreditsModal: RedeemCreditsModal;
  let signInCallback = $state<(() => void) | undefined>(undefined);
  let isSidebarExpanded = $state(false);
  const sidebarMargin = $derived(
    isSidebarExpanded ? 'md:ml-80' : 'ml-0 md:ml-12',
  );

  const currentUserResponse = useQuery(api.auth.getCurrentUser, {});
  let currentUser = $derived(
    currentUserResponse.data ?? data.currentUser ?? null,
  );

  const balanceResponse = useQuery(api.credit.balance, {});
  let balance = $derived(balanceResponse?.data ?? null);

  // Auto-launch session when coming from wizard
  $effect(() => {
    // Only auto-launch if we have wizard parameters and no existing session
    if (isNewSessionFromWizard && !sessionId && !isLaunching) {
      // Wait for auth to fully load and prevent race conditions with Home redirect
      setTimeout(() => {
        // Check if we still have the wizard parameters after the delay
        const currentUrl = new URL(window.location.href);
        const stillFromWizard =
          currentUrl.searchParams.get('new-session') === 'true';

        // Also check if a session wasn't created in the meantime
        const currentSessionId = currentUrl.searchParams.get('session');

        if (currentSessionId) {
          console.log('🧙 Session already created, skipping auto-launch');
          return;
        }

        if (stillFromWizard && window.location.pathname === '/') {
          // Read wizard parameters BEFORE cleaning them up
          const wizardAudioSourceParam = currentUrl.searchParams.get(
            'audio-source',
          ) as 'microphone' | 'file' | null;

          // Update audio source based on wizard parameters
          console.log('🧙 Wizard audio source param:', wizardAudioSourceParam);
          if (wizardAudioSourceParam === 'file') {
            const pendingFile = (window as any)?.pendingAudioFile;
            console.log('🧙 Pending file from window:', pendingFile);
            console.log(
              '🧙 Session storage:',
              sessionStorage.getItem('pendingAudioFile'),
            );
            audioSource = { type: 'file', file: pendingFile || null };
            console.log('🧙 Set audioSource to file:', audioSource);
          } else {
            audioSource = { type: 'microphone' };
            console.log('🧙 Set audioSource to microphone:', audioSource);
          }

          // Now clean up URL parameters
          currentUrl.searchParams.delete('new-session');
          currentUrl.searchParams.delete('audio-source');
          currentUrl.searchParams.delete('scenario');
          goto(currentUrl.pathname, { replaceState: true });

          // Clean up temporary file storage
          sessionStorage.removeItem('pendingAudioFile');

          // Now start the session (this will handle auth if needed)
          console.log(
            '🧙 About to call handleStart with audioSource:',
            audioSource,
          );
          isTransitioning = true;
          loaderMessage = 'Preparing session...';
          handleStart();
        }
      }, 200); // Shorter delay but after Home component's delay
    }
  });

  function openAuthModal() {
    authModal.open();
  }

  // Show loader during initial page load if we have a session in URL
  $effect(() => {
    if (sessionId && !sessionId.startsWith('undefined')) {
      isTransitioning = true;
      loaderMessage = 'Loading session...';
    }
  });

  function handleStart() {
    console.log(
      '🚀 handleStart called with audioSource:',
      audioSource,
      'currentUser:',
      !!currentUser,
    );

    if (!currentUser) {
      console.log('👤 No user, opening auth modal');
      signInCallback = () => {
        console.log('👤 Auth callback triggered');
        isTransitioning = true;
        loaderMessage = 'Signing in...';
        const interval = setInterval(() => {
          if (currentUser) {
            clearInterval(interval);
            signInCallback = undefined;
            console.log('👤 User authenticated, calling launchSession');
            launchSession();
          }
        }, 200);
      };

      openAuthModal();
    } else {
      console.log(
        '👤 User already authenticated, calling launchSession immediately',
      );
      launchSession();
    }
  }

  async function launchSession() {
    console.log('🔄 launchSession called with audioSource:', audioSource);

    if (audioSource.type === 'file' && !audioSource.file) {
      throw new Error('No audio file selected.');
    }

    isLaunching = true;
    isTransitioning = true;
    loaderMessage =
      audioSource.type === 'file'
        ? 'Processing audio file...'
        : 'Starting session...';

    try {
      // Create session
      const sessionId = await client.mutation(api.session.create, {});

      // Add session ID to URL
      await goto(`/?session=${sessionId}`, { replaceState: false });

      // Start transcription
      await client.mutation(api.transcribe.live.create, {
        sessionId,
        playbackSpeed:
          audioSource.type === 'file' ? audioSource.playbackSpeed : undefined,
      });
    } catch (error: any) {
      console.error('Failed to create session:', error);
      isLaunching = false;
      isTransitioning = false;

      // Check if error is a ConvexError about insufficient credits
      if (error.data?.message === 'Insufficient credits') {
        insufficientCreditsModal.open();
      }
    }
  }

  function sessionReady() {
    isLaunching = false;
    isTransitioning = false;
  }

  async function exitSession() {
    isLaunching = false;
    isTransitioning = true;
    loaderMessage = 'Returning to homepage...';

    // Navigate to main page without session
    await goto('/', { replaceState: false });
    isTransitioning = false;
  }

  function openRedeemCreditsModal() {
    redeemCreditsModal.open();
  }

  function onInsufficientCredits() {
    insufficientCreditsModal.open();
  }
</script>

<FullScreenLoader visible={isTransitioning} message={loaderMessage} />

<!-- Sidebar removed from session view for new design -->

<AuthModal bind:this={authModal} {currentUser} onSignIn={signInCallback} />

<InsufficientCreditsModal
  bind:this={insufficientCreditsModal}
  availableCredits={balance ?? 0}
  onRedeemCredits={openRedeemCreditsModal}
/>

<RedeemCreditsModal bind:this={redeemCreditsModal} />

<div class="transition-all duration-300">
  {#if !sessionId}
    <Home bind:audioSource dim={isLaunching} onStart={handleStart} />
  {:else}
    <div
      class:opacity-0={isTransitioning}
      class:pointer-events-none={isTransitioning}
      class="transition-opacity duration-300"
    >
      <Results
        {sessionId}
        {audioSource}
        onReady={sessionReady}
        exit={exitSession}
        {onInsufficientCredits}
      />
    </div>
  {/if}
</div>
