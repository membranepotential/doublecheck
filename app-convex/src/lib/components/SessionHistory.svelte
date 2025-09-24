<script lang="ts">
	import { useQuery } from 'convex-svelte';
	import { fly } from 'svelte/transition';
	import { api } from '../../convex/_generated/api.js';
	import type { Id } from '../../convex/_generated/dataModel.js';

	interface Props {
		clientId: string;
		isOpen: boolean;
		onClose: () => void;
		onSessionSelect: (sessionId: Id<'sessions'>) => void;
	}

	let { clientId, isOpen, onClose, onSessionSelect }: Props = $props();

	let shouldRender = $state(false);
	let isAnimating = $state(false);

	$effect(() => {
		if (isOpen) {
			shouldRender = true;
			setTimeout(() => isAnimating = true, 10);
		} else {
			isAnimating = false;
			setTimeout(() => shouldRender = false, 300);
		}
	});

	const ITEMS_PER_PAGE = 10;
	let currentPage = $state(0);

	// Query sessions with topics for this client
	const query = $derived(
		useQuery(api.session.getWithTopics, {
			clientId,
			limit: ITEMS_PER_PAGE,
			offset: currentPage * ITEMS_PER_PAGE
		})
	);

	// Pagination
	const totalSessions = $derived(query?.data?.total || 0);
	const totalPages = $derived(Math.ceil(totalSessions / ITEMS_PER_PAGE));
	const sessions = $derived(query?.data?.sessions || []);

	function formatDate(creationTime: number): string {
		const date = new Date(creationTime);
		const now = new Date();
		const diffMs = now.getTime() - date.getTime();
		const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

		if (diffDays === 0) {
			return 'Today';
		} else if (diffDays === 1) {
			return 'Yesterday';
		} else if (diffDays < 7) {
			return `${diffDays} days ago`;
		} else {
			return date.toLocaleDateString();
		}
	}

	function extractTopics(session: any): string[] {
		return session.topics || [];
	}

	function nextPage() {
		if (currentPage < totalPages - 1) {
			currentPage++;
		}
	}

	function prevPage() {
		if (currentPage > 0) {
			currentPage--;
		}
	}

	function handleSessionClick(sessionId: Id<'sessions'>) {
		onSessionSelect(sessionId);
		onClose();
	}
</script>

<!-- Backdrop -->
{#if isOpen}
	<div
		class="fixed inset-0 bg-black/50 z-40 transition-opacity"
		onclick={onClose}
		role="button"
		tabindex="0"
		onkeydown={(e) => e.key === 'Escape' && onClose()}
	></div>
{/if}

<!-- Sidebar -->
{#if shouldRender}
<div
	class="fixed top-0 right-0 h-screen w-80 bg-stone-950 border-l border-stone-800 z-50 flex flex-col transform transition-transform duration-300 ease-in-out"
	class:translate-x-0={isAnimating}
	class:translate-x-full={!isAnimating}
>
	<!-- Header -->
	<div class="flex items-center justify-between p-4 border-b border-stone-800">
		<h2 class="text-md font-geist font-semibold text-white">Session History</h2>
		<button
			onclick={onClose}
			class="p-1 rounded-lg hover:bg-stone-700 text-gray-400 hover:text-white transition-colors"
			aria-label="Close session history"
		>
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

	<!-- Content -->
	<div class="flex-1 overflow-y-auto p-4">
		{#if !query}
			<div class="flex items-center justify-center h-32">
				<div class="text-gray-400 font-afacad">Loading...</div>
			</div>
		{:else if sessions.length === 0}
			<div class="flex items-center justify-center h-32">
				<div class="text-gray-400 text-center">
					<svg
						class="w-12 h-12 mx-auto mb-2 opacity-50"
						fill="none"
						stroke="currentColor"
						viewBox="0 0 24 24"
					>
						<path
							stroke-linecap="round"
							stroke-linejoin="round"
							stroke-width="2"
							d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
						></path>
					</svg>
					<p class="font-afacad">No sessions yet</p>
				</div>
			</div>
		{:else}
			<div class="space-y-3">
				{#each sessions as session (session._id)}
					<div
						class="bg-stone-900 border border-stone-800 hover:border-stone-700 transition-colors cursor-pointer p-4"
						onclick={() => handleSessionClick(session._id)}
						role="button"
						tabindex="0"
						onkeydown={(e) =>
							(e.key === 'Enter' || e.key === ' ') && handleSessionClick(session._id)}
					>
						<div class="flex items-center justify-between mb-3">
							<div class="text-sm text-stone-400 font-afacad">
								{formatDate(session._creationTime)}
							</div>
							<div class="flex items-center gap-2 text-xs text-stone-400 font-afacad">
								<div
									class="w-2 h-2 rounded-full"
									class:bg-green-500={session.state === 'running'}
									class:bg-stone-500={session.state === 'stopped'}
								></div>
								{session.state}
							</div>
						</div>

						{#if extractTopics(session).length > 0}
							<div class="flex flex-wrap gap-1">
								{#each extractTopics(session) as topic}
									<span
										class="px-2 py-1 bg-stone-800 text-stone-300 text-xs font-afacad border border-stone-700"
									>
										{topic}
									</span>
								{/each}
							</div>
						{:else}
							<div class="text-stone-500 text-sm font-afacad italic">No topics yet</div>
						{/if}
					</div>
				{/each}
			</div>
		{/if}
	</div>

	<!-- Pagination -->
	{#if totalPages > 1}
		<div class="border-t border-stone-800 p-4">
			<div class="flex items-center justify-between">
				<button
					onclick={prevPage}
					disabled={currentPage === 0}
					class="px-3 py-2 bg-stone-800 hover:bg-stone-700 disabled:opacity-50 disabled:cursor-not-allowed text-sm transition-colors font-afacad border border-stone-700"
				>
					Previous
				</button>

				<span class="text-sm text-stone-400 font-afacad">
					{currentPage + 1} of {totalPages}
				</span>

				<button
					onclick={nextPage}
					disabled={currentPage >= totalPages - 1}
					class="px-3 py-2 bg-stone-800 hover:bg-stone-700 disabled:opacity-50 disabled:cursor-not-allowed text-sm transition-colors font-afacad border border-stone-700"
				>
					Next
				</button>
			</div>
		</div>
	{/if}
</div>
{/if}
