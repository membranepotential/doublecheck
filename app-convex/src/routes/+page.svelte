<script lang="ts">
	import { useConvexClient, useQuery } from 'convex-svelte';
	import { onMount } from 'svelte';
	import { flip } from 'svelte/animate';
	import { fly, fade } from 'svelte/transition';
	import { quintOut } from 'svelte/easing';

	import { connectAudioSocket } from '$lib/audio.js';
	import LoadingAnimation from '$lib/components/LoadingAnimation.svelte';
	import ResultRow from '$lib/components/ResultRow.svelte';
	import FactCounter from '$lib/components/FactCounter.svelte';
	import PopularTopics from '$lib/components/PopularTopics.svelte';
	import { api } from '../convex/_generated/api.js';
	import type { Id } from '../convex/_generated/dataModel.js';
	import logo from '$lib/assets/logo.svg';

	const client = useConvexClient();
	let sessionId = $state<Id<'sessions'>>();
	const query = $derived(sessionId ? useQuery(api.session.view, { session: sessionId }) : null);
	const session = $derived(query && !query.isLoading && query.data ? query.data : null);
	const statements = $derived(session ? session.statements : []);
	const appState = $derived.by(() => {
		if (!sessionId) return 'default';
		if (query && !query.isLoading) {
			if (query.data?.state === 'running') {
				return statements.length > 0 ? 'results' : 'empty';
			} else {
				return 'default'; // Session ended, back to default state
			}
		}
		return 'empty'; // Loading state, show loading animation
	});
	const websocket = $derived(
		query && !query.isLoading && query.data && query.data.state == 'running'
			? query.data?.transcription.websocket
			: null
	);
	let audioConnection = $state<any>(null);
	$effect(() => {
		if (sessionId && websocket) {
			audioConnection = connectAudioSocket(sessionId, websocket);
			return () => {
				audioConnection?.disconnect();
				audioConnection = null;
			};
		}
	});

	const checksFound = $derived(statements.filter((s) => s.check).length);

	let elapsedTimeMS = $state(0);
	let isStarting = $state(false);
	const elapsedTime = $derived.by(() => {
		const totalSeconds = Math.floor(elapsedTimeMS / 1000);
		const mins = Math.floor(totalSeconds / 60);
		const secs = totalSeconds % 60;
		return `${mins}:${secs.toString().padStart(2, '0')}`;
	});

	onMount(() => {
		const interval = setInterval(() => {
			if (session) {
				elapsedTimeMS = Math.floor(Date.now() - session._creationTime);
			}
		}, 1000);

		return () => clearInterval(interval);
	});

	async function launchSession() {
		isStarting = true;
		sessionId = await client.action(api.session.create, {});
	}

	async function stopSession() {
		if (sessionId) {
			await client.action(api.session.stop, { session: sessionId });
		}
	}
</script>

<div class="min-h-screen bg-app-bg flex flex-col">
	<!-- Header -->
	{#if appState !== 'default'}
		<header
			class="flex items-center justify-between p-4 bg-card-bg/50 backdrop-blur border-b border-gray-600"
		>
			<!-- Back Button -->
			<button
				onclick={stopSession}
				class="flex items-center gap-2 text-app-secondary hover:text-app-primary transition-colors"
			>
				<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
					<polyline points="15 18 9 12 15 6"></polyline>
				</svg>
			</button>

			<!-- Checks Counter -->
			<div class="flex items-center gap-1.5 text-app-primary">
				<!-- <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
					<path
						stroke-linecap="round"
						stroke-linejoin="round"
						stroke-width="2"
						d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
					/>
				</svg> -->
				<span class="font-afacad font-medium"> Doublecheck </span>
			</div>

			<!-- Time Display -->
			<div class="flex items-center gap-1.5 text-app-secondary">
				<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
					<circle cx="12" cy="12" r="10" />
					<polyline points="12,6 12,12 16,14" />
				</svg>
				<span class="font-afacad text-sm font-medium">{elapsedTime}</span>
			</div>
		</header>
	{/if}

	<!-- Main Content -->
	<main class="flex-1 flex flex-col">
		{#if appState === 'default'}
			<!-- Default State -->
			<div
				class="flex-1 flex flex-col items-center justify-center p-6 text-center transition-opacity duration-500"
				class:opacity-0={isStarting}
			>
				<!-- Logo -->
				<div class="mb-8 animate-pulse">
					<img src={logo} alt="Doublecheck Logo" width="88" height="112" />
				</div>

				<!-- Title & Subtitle -->
				<h1 class="text-7xl font-geist font-semibold text-app-primary mb-3">
					Double<span class="color-gray-800">check</span>
				</h1>
				<p class="text-gray-400 font-afacad text-lg mb-16 max-w-xs">
					Instant fact checking for your pocket.
				</p>

				<!-- Start Button -->
				<div class="mb-2">
					<button
						onclick={launchSession}
						class="w-30 h-20 rounded-full bg-white hover:bg-gray-100 transition-all duration-300 hover:scale-105 hover:shadow-xl flex items-center justify-center shadow-lg"
						aria-label="Start recording"
					>
						<div class="w-16 h-16 flex items-center justify-center rounded-full bg-white">
							<p class="text-black font-afacad text-xl font-medium">Start</p>
						</div>
					</button>
				</div>
			</div>

			<!-- Bottom Navigation -->
			<nav class="flex items-center justify-between p-6 bg-card-bg/30">
				<button
					class="flex flex-col items-center opacity-25 gap-1 text-app-secondary hover:text-app-primary transition-colors"
				>
					<svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
						<circle cx="12" cy="12" r="3"></circle>
						<path
							d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1 1.51V6a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"
						></path>
					</svg>
					<span class="text-xs font-afacad">Settings</span>
				</button>

				<button
					class="flex flex-col items-center opacity-25 gap-1 text-app-secondary hover:text-app-primary transition-colors"
				>
					<svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
						<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
						<circle cx="12" cy="12" r="3"></circle>
					</svg>
					<span class="text-xs font-afacad">History</span>
				</button>
			</nav>
		{:else if appState === 'empty'}
			<!-- Empty State with Loading Animation -->
			<div class="flex-1 flex flex-col items-center justify-center p-6 bg-[#070e0e]">
				<!-- Loading Animation -->
				<LoadingAnimation />
			</div>
		{:else if appState === 'results'}
			<!-- Results State -->
			<div class="flex-1 p-4">
				<!-- Mobile: Single Column, Desktop: Two Columns -->
				<div class="lg:grid lg:grid-cols-3 lg:gap-6">
					<!-- Results Rows - Left Column -->
					<div class="lg:col-span-2">
						<div class="space-y-4">
							{#each query?.data?.statements ?? [] as statement, index (statement._id)}
								<div
									class="transition-opacity duration-300 ease-out hover:!opacity-100"
									style="opacity: {Math.max(0.3, 1 - index * 0.1)}"
									animate:flip={{ duration: 500, easing: quintOut }}
									in:fly={{ y: -30, duration: 400, easing: quintOut }}
								>
									<ResultRow {statement} />
								</div>
							{/each}
						</div>
					</div>

					<!-- Charts - Right Column (Desktop Only) -->
					<div class="hidden lg:block lg:col-span-1">
						<div class="sticky top-4 space-y-6">
							<FactCounter {statements} />
							<PopularTopics {statements} />
						</div>
					</div>
				</div>
			</div>
		{/if}
	</main>
</div>
