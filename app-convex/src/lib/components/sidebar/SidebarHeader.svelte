<script lang="ts">
  interface Props {
    onToggle: () => void;
  }

  let { onToggle }: Props = $props();
</script>

<div class="flex items-center justify-between p-4 border-b border-app-border">
  <h2 class="text-md font-geist font-semibold text-white">History</h2>
  <button
    onclick={onToggle}
    class="p-1 rounded-lg hover:bg-bg-grey text-app-secondary hover:text-app-primary transition-colors"
    aria-label="Collapse sidebar"
  >
    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path
        stroke-linecap="round"
        stroke-linejoin="round"
        stroke-width="2"
        d="M11 19l-7-7 7-7m8 14l-7-7 7-7"
      ></path>
    </svg>
  </button>
</div>
