<script lang="ts">
  import logo from '$lib/assets/logo.svg';
  import AudioSourceChooser, {
    type AudioSourceSelection,
  } from '$lib/components/AudioSourceChooser.svelte';
  import Navigation from '$lib/components/Navigation.svelte';
  import HeroSection from '$lib/components/HeroSection.svelte';
  import HowItWorks from '$lib/components/HowItWorks.svelte';
  import TopicsSlider from '$lib/components/TopicsSlider.svelte';
  import RecentChecks from '$lib/components/RecentChecks.svelte';
  import AuthModal from '$lib/components/modals/AuthModal.svelte';
  import { useQuery } from 'convex-svelte';
  import { api } from '$convex/_generated/api';
  import { goto } from '$app/navigation';
  import { onMount } from 'svelte';
  import type { User } from '$convex/auth';

  interface Props {
    audioSource: AudioSourceSelection;
    dim?: boolean;
    onStart: () => void;
  }

  let { audioSource = $bindable(), dim = false, onStart }: Props = $props();

  // Authentication state
  const currentUserResponse = useQuery(api.auth.getCurrentUser, {});
  let currentUser = $derived(currentUserResponse.data ?? null);
  let authModal: AuthModal;

  // Handle login button click
  function handleLoginClick() {
    authModal.open();
  }

  // Handle successful sign in
  function handleSignIn() {
    // The query will automatically refetch when auth state changes
  }

  // Redirect logged-in users to dashboard (unless starting a new session or already have a session)
  $effect(() => {
    if (currentUser && typeof window !== 'undefined') {
      const urlParams = new URLSearchParams(window.location.search);
      const isNewSession = urlParams.get('new-session') === 'true';
      const hasSession = urlParams.get('session');

      // Only redirect if not in the middle of session creation flow
      if (!isNewSession && !hasSession) {
        // Add a small delay to prevent race conditions with other effects
        setTimeout(() => {
          const currentUrlParams = new URLSearchParams(window.location.search);
          const stillNoSession =
            !currentUrlParams.get('new-session') &&
            !currentUrlParams.get('session');
          if (stillNoSession) {
            goto('/dashboard');
          }
        }, 100);
      }
    }
  });
</script>

<div
  class="bg-[#070e0e] min-h-dvh flex flex-col transition-opacity duration-500"
  class:opacity-0={dim}
>
  <!-- Navigation -->
  <Navigation onLoginClick={handleLoginClick} />

  <!-- Hero Section -->
  <div class="flex-1 flex items-center justify-center min-h-[50vh]">
    <HeroSection onGetStarted={onStart} />
  </div>

  <!-- How It Works Section -->
  <div class="bg-[#070e0e]">
    <HowItWorks />
  </div>

  <!-- Why Fact-Checking Matters Section -->
  <div class="bg-[#070e0e] py-16 px-4">
    <div class="max-w-7xl mx-auto">
      <h2
        class="text-3xl md:text-4xl lg:text-5xl font-bold text-white text-center mb-12 font-geist"
      >
        Why Fact-Checking Matters More Than Ever
      </h2>

      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        <!-- Column 1: Speed and Scale -->
        <div class="flex flex-col space-y-4">
          <div class="text-2xl font-bold text-app-primary font-afacad">
            1. Speed & Scale of Misinformation
          </div>
          <p class="text-app-secondary text-base leading-relaxed font-afacad">
            Social media and digital platforms allow false information to reach
            millions of people within hours, far outpacing the spread of
            corrections. A misleading claim can go viral before accurate
            information has a chance to catch up, making it crucial to verify
            before sharing or acting on information.
          </p>
        </div>

        <!-- Column 2: Manipulation Techniques -->
        <div class="flex flex-col space-y-4">
          <div class="text-2xl font-bold text-app-primary font-afacad">
            2. Sophisticated Manipulation
          </div>
          <p class="text-app-secondary text-base leading-relaxed font-afacad">
            Deepfakes, AI-generated content, and doctored images have become
            increasingly convincing and accessible. What looks like a genuine
            video, quote, or photograph may be completely fabricated, making it
            impossible to trust content based on appearance alone.
          </p>
        </div>

        <!-- Column 3: Echo Chambers -->
        <div class="flex flex-col space-y-4">
          <div class="text-2xl font-bold text-app-primary font-afacad">
            3. Echo Chambers & Bias
          </div>
          <p class="text-app-secondary text-base leading-relaxed font-afacad">
            Algorithms tend to show us content that aligns with our existing
            beliefs, creating information bubbles where false claims can
            circulate unchallenged. This makes us more susceptible to accepting
            misinformation that "feels" right without questioning its accuracy,
            making deliberate fact-checking even more important.
          </p>
        </div>

        <!-- Column 4: Real-world Consequences -->
        <div class="flex flex-col space-y-4">
          <div class="text-2xl font-bold text-app-primary font-afacad">
            4. Real-World Consequences
          </div>
          <p class="text-app-secondary text-base leading-relaxed font-afacad">
            Misinformation isn't just an abstract problem—it influences
            elections, public health decisions, financial investments, and
            personal safety. False information about medical treatments,
            emergency situations, or civic processes can lead to harmful
            decisions that affect individuals and communities. Verifying
            information before acting on it or sharing it can literally save
            lives and protect democratic processes.
          </p>
        </div>
      </div>
    </div>
  </div>

  <!-- Recent Checks Section -->
  <div class="bg-[#070e0e] pt-16">
    <RecentChecks />
  </div>

  <!-- Topics Slider Section -->
  <div class="bg-[#070e0e]">
    <TopicsSlider />
  </div>

  <!-- Original Content (below hero, scrollable) -->
  <div
    class="flex-1 flex flex-col items-center p-6 text-center max-h-[50vh] overflow-y-auto"
  >
    <!-- Logo -->
    <div
      class="flex-1 flex items-center justify-center animate-pulse max-w-40 w-full py-4"
    >
      <img src={logo} alt="Doublecheck Logo" class="object-contain" />
    </div>

    <!-- Title & Subtitle -->
    <div class="shrink-0 py-4">
      <h1
        class="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-geist font-semibold text-app-primary mb-3 leading-tight w-full"
      >
        <span class="whitespace-wrap">Double<wbr />check</span>
      </h1>
      <p class="text-app-secondary font-afacad text-lg mb-4 max-w-xs mx-auto">
        Instant fact checking for your pocket.
      </p>
    </div>

    <!-- Audio source chooser -->
    <div class="shrink-0 mb-8">
      <AudioSourceChooser bind:value={audioSource} />
    </div>

    <!-- Start Button -->
    <div class="shrink-0">
      <button
        onclick={onStart}
        class="w-30 h-20 rounded-full bg-app-primary transition-all duration-300 hover:scale-105 hover:shadow-xl flex items-center justify-center shadow-lg cursor-pointer text-black font-afacad text-xl font-medium"
        aria-label="Start recording"
      >
        Start
      </button>
    </div>
  </div>
</div>

<!-- Auth Modal -->
<AuthModal bind:this={authModal} {currentUser} onSignIn={handleSignIn} />
