<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { useConvexClient } from 'convex-svelte';

	import { api } from '$convex/_generated/api.js';
	import type { Id } from '$convex/_generated/dataModel.js';

	import type { AudioSourceSelection } from '$lib/components/AudioSourceChooser.svelte';
	import AuthGuard from '$lib/components/auth/AuthGuard.svelte';
	import { config } from '$lib/config.svelte';
	import Home from '$lib/pages/Home.svelte';
	import Results from '$lib/pages/Results.svelte';

	const client = useConvexClient();

	let sessionId = $derived<Id<'sessions'> | null>(
		page.url.searchParams.get('session') as Id<'sessions'> | null
	);
	let audioSource = $state<AudioSourceSelection>({ type: 'microphone' });
	let isLaunching = $state(false);

	async function launchSession() {
		if (audioSource.type === 'file' && !audioSource.file) {
			console.error('Select an audio file before launching the session.');
			return;
		}

		isLaunching = true;

		try {
			const sessionId = await client.action(api.session.create, { config });
			//
			// Add session ID to URL
			const url = new URL(window.location.href);
			url.searchParams.set('session', sessionId);
			goto(url.pathname + url.search, { replaceState: false });
		} catch (error) {
			console.error('Failed to create session:', error);
			isLaunching = false;
			return;
		}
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

<AuthGuard>
	{#if !sessionId}
		<Home
			bind:audioSource
			dim={isLaunching}
			launch={launchSession}
			onSessionSelect={handleSessionSelect}
		/>
	{:else}
		<Results {sessionId} {audioSource} onReady={sessionReady} stop={stopSession} />
	{/if}
</AuthGuard>
