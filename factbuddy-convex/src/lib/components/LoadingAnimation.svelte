<script lang="ts">
	import { onMount, onDestroy } from 'svelte';
	import { fade } from 'svelte/transition';

	const loadingMessages = [
		'Listening in...',
		'Taking notes..',
		'Researching...',
		'Dissecting topics...',
		'Reading research papers...',
		'Catching up...',
		'Taking a deep dive...',
		'Investigating...',
		'Prioritizing...',
		'Learning something new...',
		'Delegating to agents...',
		'Comparing candidates...',
		'Double-checking...'
	];

	let currentMessages = $state<(string | null)[]>([null, null, null]);
	let intervalId: NodeJS.Timeout;

	function shuffleArray<T>(array: T[]): T[] {
		const shuffled = [...array];
		for (let i = shuffled.length - 1; i > 0; i--) {
			const j = Math.floor(Math.random() * (i + 1));
			[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
		}
		return shuffled;
	}

	function getRandomMessages(): string[] {
		const shuffled = shuffleArray(loadingMessages);
		return shuffled.slice(0, 3);
	}

	function updateMessages() {
		const newMessages = getRandomMessages();
		currentMessages = [newMessages[0], newMessages[1], newMessages[2]];
	}

	onMount(() => {
		// Start with empty messages, then fade in first set
		setTimeout(() => {
			updateMessages();
		}, 500);

		// Update messages every 5 seconds
		intervalId = setInterval(updateMessages, 5000);
	});

	onDestroy(() => {
		if (intervalId) {
			clearInterval(intervalId);
		}
	});
</script>

<div class="flex flex-col items-center justify-center text-center space-y-8">
	{#each currentMessages as message, index}
		<div class="h-8 flex items-center justify-center relative">
			{#if message}
				<div
					class="text-[#848484] font-['Afacad'] text-xl leading-6 opacity-80"
					in:fade={{ duration: 1200, delay: index * 500 }}
					out:fade={{ duration: 800, delay: (2 - index) * 300 }}
				>
					{message}
				</div>
			{/if}
		</div>
	{/each}
</div>