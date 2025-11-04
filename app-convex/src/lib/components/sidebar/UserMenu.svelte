<script lang="ts">
  interface Props {
    isOpen: boolean;
    onClose: () => void;
    onSettings: () => void;
    onRedeemCredits: () => void;
    onSignOut: () => void;
  }

  let { isOpen, onClose, onSettings, onRedeemCredits, onSignOut }: Props =
    $props();

  function handleSettings() {
    onSettings();
    onClose();
  }

  function handleRedeemCredits() {
    onRedeemCredits();
    onClose();
  }

  function handleSignOut() {
    onSignOut();
    onClose();
  }

  function handleKeyDown(event: KeyboardEvent) {
    if (event.key === 'Escape') {
      onClose();
    }
  }
</script>

{#if isOpen}
  <!-- Backdrop -->
  <div
    class="fixed inset-0 z-50"
    onclick={onClose}
    onkeydown={handleKeyDown}
    role="button"
    tabindex="0"
  ></div>

  <!-- Menu -->
  <div
    class="absolute bottom-full left-0 mb-2 w-48 bg-bg-dark border border-app-border rounded-lg shadow-lg z-50 overflow-hidden"
  >
    <button
      onclick={handleSettings}
      class="w-full px-4 py-3 text-left text-sm text-app-primary hover:bg-bg-grey transition-colors flex items-center gap-3 font-afacad"
    >
      <svg
        class="w-4 h-4"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke-width="2"
          d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
        />
        <path
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke-width="2"
          d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
        />
      </svg>
      Settings
    </button>

    <button
      onclick={handleRedeemCredits}
      class="w-full px-4 py-3 text-left text-sm text-app-primary hover:bg-bg-grey transition-colors flex items-center gap-3 font-afacad"
    >
      <svg
        class="w-4 h-4"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke-width="2"
          d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
        />
      </svg>
      Redeem Credits
    </button>

    <div class="border-t border-app-border"></div>

    <button
      onclick={handleSignOut}
      class="w-full px-4 py-3 text-left text-sm text-app-primary hover:bg-bg-grey transition-colors flex items-center gap-3 font-afacad"
    >
      <svg
        class="w-4 h-4"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke-width="2"
          d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
        />
      </svg>
      Sign Out
    </button>
  </div>
{/if}
