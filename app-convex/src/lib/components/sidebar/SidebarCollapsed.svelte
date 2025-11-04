<script lang="ts">
  import type { User } from '$convex/auth';

  interface Props {
    currentUser: User | null;
    userInitials: string;
    onToggle: () => void;
  }

  let { currentUser, userInitials, onToggle }: Props = $props();
</script>

<button
  onclick={onToggle}
  class="hidden md:flex flex-1 flex-col items-center justify-between py-4 hover:bg-bg-grey transition-colors w-full"
>
  <!-- Expand Button at Top -->
  <div class="flex items-center justify-center w-full py-2">
    <svg
      class="w-4 h-4 text-gray-400"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
    >
      <path
        stroke-linecap="round"
        stroke-linejoin="round"
        stroke-width="2"
        d="M13 5l7 7-7 7M5 5l7 7-7 7"
      ></path>
    </svg>
  </div>

  <!-- User Logo at Bottom -->
  <div class="flex items-center justify-center w-full pb-2">
    {#if currentUser}
      <div
        class="w-6 h-6 rounded-full bg-white flex items-center justify-center text-black font-geist font-semibold text-xs"
      >
        {userInitials}
      </div>
    {:else}
      <div
        class="w-6 h-6 rounded-full bg-white flex items-center justify-center text-black"
      >
        <svg
          class="w-3 h-3"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
          />
        </svg>
      </div>
    {/if}
  </div>
</button>
