<script lang="ts">
	import { onMount } from 'svelte';

	interface Props {
		startTime: number; // Timestamp in milliseconds
	}

	let { startTime }: Props = $props();

	let elapsedTimeMS = $state(Math.floor(Date.now() - startTime));
	let minutes = $derived(Math.floor(elapsedTimeMS / 60000));
	let seconds = $derived(Math.floor((elapsedTimeMS % 60000) / 1000));
	let paddedSeconds = $derived(seconds.toString().padStart(2, '0'));

	onMount(() => {
		const interval = setInterval(() => {
			elapsedTimeMS = Math.floor(Date.now() - startTime);
		}, 1000);

		return () => clearInterval(interval);
	});
</script>

<div class="flex items-center gap-1.5 text-app-secondary">
	<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
		<circle cx="12" cy="12" r="10" />
		<polyline points="12,6 12,12 16,14" />
	</svg>
	<span class="font-afacad text-sm font-medium">{minutes}:{paddedSeconds}</span>
</div>
