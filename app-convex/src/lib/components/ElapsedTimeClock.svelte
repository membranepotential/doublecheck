<script lang="ts">
	interface Props {
		startTime: number; // Timestamp in milliseconds
		endTime?: number; // Optional end time to stop the clock
	}

	let { startTime, endTime }: Props = $props();

	let dueTime = $state(endTime ?? Date.now());
	let elapsedTimeMS = $derived(Math.floor(dueTime - startTime));
	let minutes = $derived(Math.floor(elapsedTimeMS / 60000));
	let seconds = $derived(Math.floor((elapsedTimeMS % 60000) / 1000));
	let paddedSeconds = $derived(seconds.toString().padStart(2, '0'));

	$effect(() => {
		if (endTime) {
			dueTime = endTime;
		} else {
			const interval = setInterval(() => {
				dueTime = Date.now();
			}, 1000);
			return () => clearInterval(interval);
		}
	});
</script>

<div class="flex items-center gap-1.5 text-app-secondary">
	<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
		<circle cx="12" cy="12" r="10" />
		<polyline points="12,6 12,12 16,14" />
	</svg>
	<span class="font-afacad text-sm font-medium">{minutes}:{paddedSeconds}</span>
</div>
