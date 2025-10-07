<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { useConvexClient, useQuery } from 'convex-svelte';

	import { api } from '$convex/_generated/api.js';
	import type { Id } from '$convex/_generated/dataModel.js';

	import AuthModal from '$lib/components/AuthModal.svelte';
	import type { AudioSourceSelection } from '$lib/components/AudioSourceChooser.svelte';
	import Sidebar from '$lib/components/Sidebar.svelte';
	import { config } from '$lib/config.svelte';
	import Home from '$lib/pages/Home.svelte';
	import Results from '$lib/pages/Results.svelte';
	import { type PageProps } from './$types';

	const client = useConvexClient();

	let { data }: PageProps = $props();

	let sessionId = $derived<Id<'sessions'> | null>(
		page.url.searchParams.get('session') as Id<'sessions'> | null
	);
	let audioSource = $state<AudioSourceSelection>({ type: 'microphone' });
	let isLaunching = $state(false);

	let isAuthModalOpen = $state(false);
	let signInCallback = $state<(() => void) | undefined>(undefined);
	let isSidebarExpanded = $state(false);
	const sidebarMargin = $derived(isSidebarExpanded ? 'md:ml-80' : 'ml-0 md:ml-12');

	const currentUserResponse = useQuery(api.auth.getCurrentUser, {});
	let currentUser = $derived(currentUserResponse.data ?? data.currentUser ?? null);

	function openAuthModal() {
		isAuthModalOpen = true;
	}

	function closeAuthModal() {
		isAuthModalOpen = false;
	}

	function handleStart() {
		if (!currentUser) {
			signInCallback = () => {
				const interval = setInterval(() => {
					if (currentUser) {
						clearInterval(interval);
						signInCallback = undefined;
						launchSession();
					}
				}, 200);
			};

			openAuthModal();
		} else {
			launchSession();
		}
	}

	async function launchSession() {
		if (audioSource.type === 'file' && !audioSource.file) {
			console.error('Select an audio file before launching the session.');
			return;
		}

		isLaunching = true;

		try {
			const sessionId = await client.action(api.session.create, { config });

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

<Sidebar
	{currentUser}
	bind:isExpanded={isSidebarExpanded}
	onSessionSelect={handleSessionSelect}
	onAuthClick={openAuthModal}
/>

<AuthModal
	isOpen={isAuthModalOpen}
	{currentUser}
	onClose={closeAuthModal}
	onSignIn={signInCallback}
/>

<div class="transition-all duration-300 {sidebarMargin}">
	{#if !sessionId}
		<Home bind:audioSource dim={isLaunching} onStart={handleStart} />
	{:else}
		<Results {sessionId} {audioSource} onReady={sessionReady} stop={stopSession} />
	{/if}
</div>
