<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		isOpen: boolean;
		onClose: () => void;
		title: string;
		side?: 'left' | 'right';
		children: Snippet;
	}

	let { isOpen, onClose, title, side = 'right', children }: Props = $props();

	let shouldRender = $state(false);
	let isAnimating = $state(false);

	$effect(() => {
		if (isOpen) {
			shouldRender = true;
			setTimeout(() => (isAnimating = true), 10);
		} else {
			isAnimating = false;
			setTimeout(() => (shouldRender = false), 300);
		}
	});

	const sideClasses = $derived(
		{
			left: 'left-0 border-r',
			right: 'right-0 border-l'
		}[side]
	);

	const transformClasses = $derived(
		{
			left: {
				open: 'translate-x-0',
				closed: '-translate-x-full'
			},
			right: {
				open: 'translate-x-0',
				closed: 'translate-x-full'
			}
		}[side]
	);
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
		class="fixed top-0 h-screen w-80 bg-stone-950 border-stone-800 z-50 flex flex-col transform transition-transform duration-300 ease-in-out {sideClasses}"
		class:translate-x-0={isAnimating && transformClasses.open}
		class:-translate-x-full={!isAnimating && side === 'left'}
		class:translate-x-full={!isAnimating && side === 'right'}
	>
		<!-- Header -->
		<div class="flex items-center justify-between p-4 border-b border-stone-800">
			<h2 class="text-md font-geist font-semibold text-white">{title}</h2>
			<button
				onclick={onClose}
				class="p-1 rounded-lg hover:bg-stone-700 text-gray-400 hover:text-white transition-colors"
				aria-label="Close {title.toLowerCase()}"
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
			{@render children()}
		</div>
	</div>
{/if}
