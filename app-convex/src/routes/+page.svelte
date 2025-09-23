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

	async function launchSession() {
		sessionId = await client.action(api.session.create, {});
	}

	async function stopSession() {
		if (sessionId) {
			await client.action(api.session.stop, { session: sessionId });
			sessionId = undefined;
		}
	}
</script>

<div class="min-h-screen bg-app-bg flex flex-col">
	{#if !sessionId}
		<Home bind:audioSource launch={launchSession} />
	{:else}
		<Results {sessionId} {audioSource} stop={stopSession} />
	{/if}
</div>
