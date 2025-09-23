<script lang="ts">
	import { useConvexClient } from 'convex-svelte';

	import { api } from '../convex/_generated/api.js';
	import type { Id } from '../convex/_generated/dataModel.js';

	import Home from '$lib/pages/Home.svelte';
	import Results from '$lib/pages/Results.svelte';
	import type { AudioSourceSelection } from '$lib/components/AudioSourceChooser.svelte';

	const client = useConvexClient();

	let sessionId = $state<Id<'sessions'>>();
	let audioSource = $state<AudioSourceSelection>({ type: 'microphone' });
	let isLaunching = $state(false);

	async function launchSession() {
		isLaunching = true;
		sessionId = await client.action(api.session.create, {});
	}

	function sessionReady() {
		isLaunching = false;
	}

	async function stopSession() {
		if (sessionId) {
			await client.action(api.session.stop, { session: sessionId });
			sessionId = undefined;
		}
		isLaunching = false;
	}
</script>

<div class="min-h-screen bg-app-bg flex flex-col">
	{#if !sessionId}
		<Home bind:audioSource dim={isLaunching} launch={launchSession} />
	{:else}
		<Results {sessionId} {audioSource} onReady={sessionReady} stop={stopSession} />
	{/if}
</div>
