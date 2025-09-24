<script lang="ts">
	import { useConvexClient } from 'convex-svelte';
	import { page } from '$app/stores';
	import { goto } from '$app/navigation';

	import { api } from '../convex/_generated/api.js';
	import type { Id } from '../convex/_generated/dataModel.js';

	import Home from '$lib/pages/Home.svelte';
	import Results from '$lib/pages/Results.svelte';
	import type { AudioSourceSelection } from '$lib/components/AudioSourceChooser.svelte';

	const client = useConvexClient();

	let sessionId = $state<Id<'sessions'>>();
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

	// Initialize sessionId from URL params
	$effect(() => {
		const urlSessionId = $page.url.searchParams.get('session');
		if (urlSessionId) {
			sessionId = urlSessionId as Id<'sessions'>;
		}
	});

	async function launchSession() {
		isLaunching = true;
		sessionId = await client.action(api.session.create, { clientId });

		// Store in localStorage
		if (typeof window !== 'undefined') {
			localStorage.setItem('sessionId', sessionId);
		}

		// Add session ID to URL
		const url = new URL(window.location.href);
		url.searchParams.set('session', sessionId);
		goto(url.pathname + url.search, { replaceState: true });
	}

	function sessionReady() {
		isLaunching = false;
	}

	function handleSessionSelect(selectedSessionId: Id<'sessions'>) {
		sessionId = selectedSessionId;

		// Add session ID to URL
		const url = new URL(window.location.href);
		url.searchParams.set('session', sessionId);
		goto(url.pathname + url.search, { replaceState: true });
	}

	async function stopSession() {
		if (sessionId) {
			await client.action(api.session.stop, { session: sessionId });
			sessionId = undefined;
		}
		isLaunching = false;

		// Clear session ID from URL
		const url = new URL(window.location.href);
		url.searchParams.delete('session');
		goto(url.pathname + url.search, { replaceState: true });
	}
</script>

<div class="h-screen bg-app-bg flex flex-col">
	{#if !sessionId}
		<Home bind:audioSource dim={isLaunching} launch={launchSession} {clientId} onSessionSelect={handleSessionSelect} />
	{:else}
		<Results {sessionId} {audioSource} onReady={sessionReady} stop={stopSession} />
	{/if}
</div>
