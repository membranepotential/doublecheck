<script lang="ts">
  interface Props {
    currentPage: number;
    totalPages: number;
    onPrevPage: () => void;
    onNextPage: () => void;
  }

  let { currentPage, totalPages, onPrevPage, onNextPage }: Props = $props();
</script>

{#if totalPages > 1}
  <div class="border-t border-app-border pt-4 mt-4">
    <div class="flex items-center justify-between">
      <button
        onclick={onPrevPage}
        disabled={currentPage === 0}
        class="px-3 py-2 bg-bg-dark hover:bg-bg-gray disabled:opacity-50 disabled:cursor-not-allowed text-sm transition-colors font-afacad border border-stone-700"
      >
        Previous
      </button>

      <span class="text-sm text-app-secondary font-afacad">
        {currentPage + 1} of {totalPages}
      </span>

      <button
        onclick={onNextPage}
        disabled={currentPage >= totalPages - 1}
        class="px-3 py-2 bg-bg-dark hover:bg-bg-gray disabled:opacity-50 disabled:cursor-not-allowed
               text-sm transition-colors font-afacad border border-app-border"
      >
        Next
      </button>
    </div>
  </div>
{/if}
