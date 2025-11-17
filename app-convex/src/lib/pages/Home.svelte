<script lang="ts">
  import { goto } from '$app/navigation';
  import { useConvexClient, useQuery } from 'convex-svelte';

  import { api } from '$convex/_generated/api';
  import logo from '$lib/assets/logo.svg';
  import type { AudioSourceSelection } from '$lib/audio/sources';
  import AudioSourceChooser from '$lib/components/home/AudioSourceChooser.svelte';
  import HeroSection from '$lib/components/home/HeroSection.svelte';
  import HowItWorks from '$lib/components/home/HowItWorks.svelte';
  import Navigation from '$lib/components/home/Navigation.svelte';
  import RecentChecks from '$lib/components/home/RecentChecks.svelte';
  import TopicsSlider from '$lib/components/home/TopicsSlider.svelte';
  import AuthModal from '$lib/components/modals/AuthModal.svelte';
  import SessionWizardModal from '$lib/components/modals/SessionWizardModal.svelte';

  interface Props {
    audioSource: AudioSourceSelection;
    dim?: boolean;
    onStart: () => void;
  }

  let { audioSource = $bindable(), dim = false, onStart }: Props = $props();

  // Convex client for mutations
  const client = useConvexClient();

  // Authentication state
  const currentUserResponse = useQuery(api.auth.getCurrentUser, {});
  let currentUser = $derived(currentUserResponse.data ?? null);

  let authModal: AuthModal;
  let sessionWizardModal: SessionWizardModal;

  // Handle login button click
  function handleLoginClick() {
    authModal.open();
  }

  // Handle successful sign in
  function handleSignIn() {
    // The query will automatically refetch when auth state changes
  }

  // Handle start session from navigation
  function handleStartSession() {
    sessionWizardModal.open();
  }

  // Handle session creation from modal
  async function handleSessionComplete() {
    try {
      const sourceType =
        audioSource.type === 'microphone' ? 'live' : 'recording';
      const sessionId = await client.mutation(api.session.create, {
        sourceType,
      });

      // Navigate to the created session
      await goto(`/?session=${sessionId}`);
    } catch (error) {
      console.error('Failed to create session:', error);
    }
  }
</script>

<div
  class="bg-app-bg min-h-dvh flex flex-col transition-opacity duration-500"
  class:opacity-0={dim}
>
  <!-- Navigation -->
  <Navigation
    {currentUser}
    onLoginClick={handleLoginClick}
    onStartSession={handleStartSession}
  />

  <!-- Hero Section -->
  <div class="flex-1 flex items-center justify-center min-h-[50vh]">
    <HeroSection onGetStarted={onStart} />
  </div>

  <!-- How It Works Section -->
  <HowItWorks />

  <!-- Recent Checks Section -->
  <div class="bg-app-bg pt-16">
    <RecentChecks />
  </div>

  <!-- Topics Slider Section -->
  <div class="bg-app-bg">
    <TopicsSlider />
  </div>

  <!-- Why Fact-Checking Matters Section -->
  <div class="bg-app-bg py-16 px-8">
    <div class="max-w-7xl flex px- mx-auto">
      <div class="col-span-2">
        <h2
          class="text-3xl md:text-4xl lg:text-6xl pr-8 font-medium text-white text-left mb-12 font-geist"
          style="font-family: var(--font-family-platypi);"
        >
          Why Fact-Checking Matters More Than Ever
        </h2>
      </div>
      <div
        class=" grid-cols-2 flex flex-col md:grid-cols-2 lg:grid-cols-4 col-span-2 gap-8"
      >
        <!-- Column 1: Speed and Scale -->
        <div class="flex flex-col col-span-2 space-y-4">
          <div class="text-2xl font-medium text-app-primary font-afacad">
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
          <div class="text-2xl font-medium text-app-primary">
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
          <p class="text-app-secondary text-lg leading-relaxed">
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

  <!-- Original Content (below hero, scrollable) - HIDDEN -->
  <div
    class="hidden flex-1 flex-col items-center p-6 text-center max-h-[50vh] overflow-y-auto"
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

  <!-- Footer -->
  <footer class="bg-app-bg border-t border-gray-600 py-12 px-8 mt-16">
    <div class="max-w-7xl mx-auto">
      <div class="grid grid-cols-1 md:grid-cols-4 gap-8">
        <!-- Brand Column -->
        <div class="col-span-1 md:col-span-4">
          <h3
            class="text-2xl font-medium text-white mb-4"
            style="font-family: var(--font-family-platypi);"
          >
            Doublecheck
          </h3>
          <p
            class="text-[#d2d2d2] text-sm leading-relaxed font-afacad max-w-md"
          >
            Instant fact checking powered by AI. Verify claims in real-time with
            confidence.
          </p>
        </div>

        <!-- Quick Links Column - HIDDEN -->
        <div class="hidden col-span-1">
          <h4 class="text-lg font-medium text-white mb-4 font-afacad">
            Product
          </h4>
          <ul class="space-y-2">
            <li>
              <a
                href="/dashboard"
                class="text-[#d2d2d2] hover:text-app-primary transition-colors text-sm font-afacad"
              >
                Dashboard
              </a>
            </li>
            <li>
              <a
                href="#how-it-works"
                class="text-[#d2d2d2] hover:text-app-primary transition-colors text-sm font-afacad"
              >
                How It Works
              </a>
            </li>
            <li>
              <a
                href="#recent-checks"
                class="text-[#d2d2d2] hover:text-app-primary transition-colors text-sm font-afacad"
              >
                Recent Checks
              </a>
            </li>
          </ul>
        </div>

        <!-- Resources Column - HIDDEN -->
        <div class="hidden col-span-1">
          <h4 class="text-lg font-medium text-white mb-4 font-afacad">
            Resources
          </h4>
          <ul class="space-y-2">
            <li>
              <a
                href="#api"
                class="text-[#d2d2d2] hover:text-app-primary transition-colors text-sm font-afacad"
              >
                API Documentation
              </a>
            </li>
            <li>
              <a
                href="#privacy"
                class="text-[#d2d2d2] hover:text-app-primary transition-colors text-sm font-afacad"
              >
                Privacy Policy
              </a>
            </li>
            <li>
              <a
                href="#tos"
                class="text-[#d2d2d2] hover:text-app-primary transition-colors text-sm font-afacad"
              >
                Terms of Service
              </a>
            </li>
          </ul>
        </div>

        <!-- Contact Column - HIDDEN -->
        <div class="hidden col-span-1">
          <h4 class="text-lg font-medium text-white mb-4 font-afacad">
            Connect
          </h4>
          <ul class="space-y-2">
            <li>
              <a
                href="#support"
                class="text-[#d2d2d2] hover:text-app-primary transition-colors text-sm font-afacad"
              >
                Support
              </a>
            </li>
            <li>
              <a
                href="#feedback"
                class="text-[#d2d2d2] hover:text-app-primary transition-colors text-sm font-afacad"
              >
                Feedback
              </a>
            </li>
            <li>
              <a
                href="#contact"
                class="text-[#d2d2d2] hover:text-app-primary transition-colors text-sm font-afacad"
              >
                Contact Us
              </a>
            </li>
          </ul>
        </div>
      </div>

      <!-- Bottom Bar -->
      <div class="mt-12 pt-8 border-t border-gray-800">
        <div class="flex flex-col md:flex-row justify-between items-center">
          <p class="text-app-secondary text-sm font-afacad mb-4 md:mb-0">
            © 2024 Doublecheck. All rights reserved.
          </p>
          <div class="flex space-x-6">
            <a
              href="#twitter"
              class="text-app-secondary hover:text-[#d2d2d2] transition-colors"
              aria-label="Twitter"
            >
              <svg
                class="w-5 h-5"
                fill="currentColor"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  d="M8.29 20.251c7.547 0 11.675-6.253 11.675-11.675 0-.178 0-.355-.012-.53A8.348 8.348 0 0022 5.92a8.19 8.19 0 01-2.357.646 4.118 4.118 0 001.804-2.27 8.224 8.224 0 01-2.605.996 4.107 4.107 0 00-6.993 3.743 11.65 11.65 0 01-8.457-4.287 4.106 4.106 0 001.27 5.477A4.072 4.072 0 012.8 9.713v.052a4.105 4.105 0 003.292 4.022 4.095 4.095 0 01-1.853.07 4.108 4.108 0 003.834 2.85A8.233 8.233 0 012 18.407a11.616 11.616 0 006.29 1.84"
                />
              </svg>
            </a>
            <a
              href="#github"
              class="text-app-secondary hover:text-[#d2d2d2] transition-colors"
              aria-label="GitHub"
            >
              <svg
                class="w-5 h-5"
                fill="currentColor"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  fill-rule="evenodd"
                  d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
                  clip-rule="evenodd"
                />
              </svg>
            </a>
            <a
              href="#external"
              class="text-app-secondary hover:text-[#d2d2d2] transition-colors"
              aria-label="External Link"
            >
              <svg
                class="w-5 h-5"
                fill="currentColor"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  fill-rule="evenodd"
                  d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10c5.51 0 10-4.48 10-10S17.51 2 12 2zm6.605 4.61a8.502 8.502 0 011.93 5.314c-.281-.054-3.101-.629-5.943-.271-.065-.141-.12-.293-.184-.445a25.416 25.416 0 00-.564-1.236c3.145-1.28 4.577-3.124 4.761-3.362zM12 3.475c2.17 0 4.154.813 5.662 2.148-.152.216-1.443 1.941-4.48 3.08-1.399-2.57-2.95-4.675-3.189-5A8.687 8.687 0 0112 3.475zm-3.633.803a53.896 53.896 0 013.167 4.935c-3.992 1.063-7.517 1.04-7.896 1.04a8.581 8.581 0 014.729-5.975zM3.453 12.01v-.26c.37.01 4.512.065 8.775-1.215.25.477.477.965.694 1.453-.109.033-.228.065-.336.098-4.404 1.42-6.747 5.303-6.942 5.629a8.522 8.522 0 01-2.19-5.705zM12 20.547a8.482 8.482 0 01-5.239-1.8c.152-.315 1.888-3.656 6.703-5.337.022-.01.033-.01.054-.022a35.318 35.318 0 011.823 6.475 8.4 8.4 0 01-3.341.684zm4.761-1.465c-.086-.52-.542-3.015-1.659-6.084 2.679-.423 5.022.271 5.314.369a8.468 8.468 0 01-3.655 5.715z"
                  clip-rule="evenodd"
                />
              </svg>
            </a>
          </div>
        </div>
      </div>
    </div>
  </footer>
</div>

<!-- Auth Modal -->
<AuthModal bind:this={authModal} {currentUser} onSignIn={handleSignIn} />

<!-- Session Wizard Modal -->
<SessionWizardModal
  bind:this={sessionWizardModal}
  onComplete={handleSessionComplete}
/>
