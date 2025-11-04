<script lang="ts">
  import { invalidate } from '$app/navigation';
  import type { User } from '$convex/auth';
  import { authClient } from '$lib/auth-client';
  import RedeemCreditsModal from '../modals/RedeemCreditsModal.svelte';
  import SettingsModal from '../modals/SettingsModal.svelte';
  import UserMenu from './UserMenu.svelte';

  interface Props {
    currentUser: User | null;
    userInitials: string;
    balance: number | null | undefined;
    onAuthClick: () => void;
  }

  let { currentUser, userInitials, balance, onAuthClick }: Props = $props();

  let isMenuOpen = $state(false);
  let settingsModal: SettingsModal;
  let redeemCreditsModal: RedeemCreditsModal;

  function toggleMenu() {
    isMenuOpen = !isMenuOpen;
  }

  function closeMenu() {
    isMenuOpen = false;
  }

  function openSettings() {
    settingsModal.open();
  }

  function openRedeemCredits() {
    redeemCreditsModal.open();
  }

  async function signOut() {
    const result = await authClient.signOut();
    if (result.error) {
      console.error('Sign out error:', result.error);
    }
    await invalidate('app:token');
  }
</script>

<div class="border-t border-app-border p-4">
  {#if currentUser}
    <div class="relative">
      <button
        onclick={toggleMenu}
        class="w-full flex items-center gap-3 hover:bg-bg-grey rounded p-2 transition-colors"
      >
        <div
          class="w-8 h-8 rounded-full bg-white flex items-center justify-center text-black font-geist font-semibold text-sm shrink-0"
        >
          {userInitials}
        </div>
        <div class="flex-1 min-w-0 text-left">
          <div
            class="text-sm text-app-primary font-afacad font-medium truncate"
          >
            {currentUser.name || currentUser.email}
          </div>
          <div class="text-sm text-app-secondary font-afacad">
            {Math.round(balance ?? 0)} credits
          </div>
        </div>
        <svg
          class="w-4 h-4 text-app-secondary shrink-0 transition-transform"
          class:rotate-180={isMenuOpen}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M19 9l-7 7-7-7"
          />
        </svg>
      </button>

      <UserMenu
        isOpen={isMenuOpen}
        onClose={closeMenu}
        onSettings={openSettings}
        onRedeemCredits={openRedeemCredits}
        onSignOut={signOut}
      />
    </div>
  {:else}
    <button
      onclick={onAuthClick}
      class="w-full bg-white hover:bg-gray-100 text-black font-afacad font-medium py-2 px-4 rounded transition-all duration-200"
    >
      Sign in / Sign up
    </button>
  {/if}
</div>

<SettingsModal bind:this={settingsModal} />
<RedeemCreditsModal bind:this={redeemCreditsModal} />
