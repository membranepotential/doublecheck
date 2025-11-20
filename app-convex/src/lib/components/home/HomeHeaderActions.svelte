<script lang="ts">
  import { goto } from '$app/navigation';
  import type { User } from '$convex/auth';

  interface Props {
    currentUser?: User | null;
    onLoginClick?: () => void;
    onStartSession?: () => void;
  }

  let { currentUser, onLoginClick, onStartSession }: Props = $props();

  function handleLogin() {
    if (onLoginClick) {
      onLoginClick();
    } else {
      console.log('Login clicked');
    }
  }

  function handleDashboard() {
    goto('/dashboard');
  }

  function handleStartSession() {
    if (onStartSession) {
      onStartSession();
    }
  }
</script>

<div class="flex-1 flex items-center justify-end gap-4">
  {#if currentUser}
    <button
      onclick={handleDashboard}
      class="font-medium text-[#d2d2d2] text-[16px] lg:text-[18px] hover:text-white transition-colors duration-200 cursor-pointer"
      style="font-family: 'Outfit', sans-serif;"
      aria-label="Go to dashboard"
    >
      Dashboard
    </button>
    <button
      onclick={handleStartSession}
      class="font-medium text-white bg-[#2bbf7f] px-4 py-2 rounded-lg text-[16px] lg:text-[18px] hover:bg-[#26a86f] transition-colors duration-200 cursor-pointer"
      style="font-family: 'Outfit', sans-serif;"
      aria-label="Start new session"
    >
      Start Session
    </button>
  {:else}
    <button
      onclick={handleLogin}
      class="font-medium text-[#d2d2d2] text-[16px] lg:text-[18px] hover:text-white transition-colors duration-200 cursor-pointer"
      style="font-family: 'Outfit', sans-serif;"
      aria-label="Log in to your account"
    >
      Log in
    </button>
  {/if}
</div>
