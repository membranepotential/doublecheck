<script lang="ts">
  import { goto } from '$app/navigation';
  import { resolve } from '$app/paths';
  import type { User } from '$convex/auth';

  interface Props {
    currentUser?: User | null;
    onLoginClick?: () => void;
    onSignupClick?: () => void;
    onStartSession?: () => void;
  }

  let { currentUser, onLoginClick, onSignupClick, onStartSession }: Props =
    $props();
</script>

<div class="flex flex-1 items-center justify-end gap-4 lg:gap-6">
  {#if currentUser}
    <button
      onclick={() => goto(resolve('/(user)/dashboard'))}
      class="font-medium text-offwhite text-[16px] lg:text-[18px] hover:text-white transition duration-200 cursor-pointer font-family-outfit"
      aria-label="Go to dashboard"
    >
      Dashboard
    </button>
    <button
      onclick={() => onStartSession?.()}
      class="font-medium text-white bg-[#26a86f] px-2 lg:px-4 py-1 lg:py-2 rounded-lg lg:rounded-2xl text-[16px] lg:text-[18px] hover:bg-confirmed hover:scale-[1.05] transition duration-200 cursor-pointer font-family-outfit text-nowrap"
      aria-label="Start new session"
    >
      Start
    </button>
  {:else}
    <button
      onclick={() => onLoginClick?.()}
      class="font-medium text-offwhite text-[16px] lg:text-[18px] hover:text-white transition duration-200 cursor-pointer font-family-outfit"
      aria-label="Log in to your account"
    >
      Log in
    </button>
    <button
      onclick={() => onSignupClick?.()}
      class="font-medium text-offwhite text-[16px] lg:text-[18px] hover:text-white transition duration-200 cursor-pointer font-family-outfit"
      aria-label="Sign up a new account"
    >
      Sign up
    </button>
  {/if}
</div>
