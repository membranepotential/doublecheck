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
	<div class="border-t border-stone-800 pt-4 mt-4">
		<div class="flex items-center justify-between">
			<button
				onclick={onPrevPage}
				disabled={currentPage === 0}
				class="px-3 py-2 bg-stone-800 hover:bg-stone-700 disabled:opacity-50 disabled:cursor-not-allowed text-sm transition-colors font-afacad border border-stone-700"
			>
				Previous
			</button>

			<span class="text-sm text-stone-400 font-afacad">
				{currentPage + 1} of {totalPages}
			</span>

			<button
				onclick={onNextPage}
				disabled={currentPage >= totalPages - 1}
				class="px-3 py-2 bg-stone-800 hover:bg-stone-700 disabled:opacity-50 disabled:cursor-not-allowed text-sm transition-colors font-afacad border border-stone-700"
			>
				Next
			</button>
		</div>
	</div>
{/if}
