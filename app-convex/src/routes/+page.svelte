<script lang="ts">
	import { useConvexClient } from 'convex-svelte';
	import { goto } from '$app/navigation';
	import { page } from '$app/state';

	import { api } from '../convex/_generated/api.js';
	import type { Id } from '../convex/_generated/dataModel.js';

	import Home from '$lib/pages/Home.svelte';
	import Results from '$lib/pages/Results.svelte';
	import type { AudioSourceSelection } from '$lib/components/AudioSourceChooser.svelte';
	import { config } from '$lib/config.svelte';

	const client = useConvexClient();

	let sessionId = $derived<Id<'sessions'> | null>(
		page.url.searchParams.get('session') as Id<'sessions'> | null
	);
	let audioSource = $state<AudioSourceSelection>({ type: 'microphone' });
	let isLaunching = $state(false);

	// Client ID management
	function getOrCreateClientId(): string {
		if (typeof window === 'undefined') return '';

		let clientId = localStorage.getItem('clientId');
		if (!clientId) {
			clientId = crypto.randomUUID();
			localStorage.setItem('clientId', clientId);
		}
		return clientId;
	}

	const clientId = getOrCreateClientId();

	async function launchSession() {
		if (audioSource.type === 'file' && !audioSource.file) {
			console.error('Select an audio file before launching the session.');
			return;
		}

		isLaunching = true;
		const sessionId = await client.action(api.session.create, { clientId, config });

		// Add session ID to URL
		const url = new URL(window.location.href);
		url.searchParams.set('session', sessionId);
		goto(url.pathname + url.search, { replaceState: false });
	}

	function sessionReady() {
		isLaunching = false;
	}

	function handleSessionSelect(sessionId: Id<'sessions'>) {
		// Add session ID to URL
		const url = new URL(window.location.href);
		url.searchParams.set('session', sessionId);
		goto(url.pathname + url.search, { replaceState: false });
	}

	async function stopSession() {
		if (sessionId) {
			await client.action(api.session.stop, { session: sessionId });
		}
		isLaunching = false;

		// Clear session ID from URL
		const url = new URL(window.location.href);
		url.searchParams.delete('session');
		goto(url.pathname + url.search, { replaceState: false });
	}
</script>

<div class="h-screen bg-app-bg flex flex-col">
	{#if !sessionId}
		<Home
			bind:audioSource
			dim={isLaunching}
			launch={launchSession}
			{clientId}
			onSessionSelect={handleSessionSelect}
		/>
	{:else}
		<Results {sessionId} {audioSource} onReady={sessionReady} stop={stopSession} />
	{/if}
</div>
