<script lang="ts">
  interface Props {
    onEndSession: () => void;
  }

  let { onEndSession }: Props = $props();
</script>

<!-- Center: Session Controls -->
<div class="flex-1 flex items-center justify-center gap-3"></div>

<!-- Right: End Session Button -->
<div class="flex items-center justify-end">
  <button
    onclick={onEndSession}
    class="h-10 flex items-center gap-2 px-2 text-[#d2d2d2] hover:text-gray-600 border border-gray-600 hover:border-gray-500 bg-white text-gray-900 rounded-lg transition-colors"
  >
    <span class="font-family-outfit text-xs leading-3.5">End Session</span>
    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path
        stroke-linecap="round"
        stroke-linejoin="round"
        stroke-width="2"
        d="M6 18L18 6M6 6l12 12"
      ></path>
    </svg>
  </button>
</div>
