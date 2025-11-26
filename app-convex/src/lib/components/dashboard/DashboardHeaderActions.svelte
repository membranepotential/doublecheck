<script lang="ts">
  interface Props {
    onLogout: () => void;
  }

  let { onLogout }: Props = $props();
</script>

<div class="flex-1 flex items-center justify-end">
  <button
    onclick={onLogout}
    class="flex items-center gap-2 px-4 py-2 hover:text-gray-600 border border-gray-600 hover:border-gray-500 bg-white text-gray-900 rounded-lg transition-colors"
  >
    <p
      class="font-family-outfit font-normal text-charcoal text-[16px] leading-[14px] whitespace-nowrap"
    >
      Log Out
    </p>
  </button>
</div>
