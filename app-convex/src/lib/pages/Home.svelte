<script lang="ts">
	import { useQuery } from 'convex-svelte';

	import { api } from '$convex/_generated/api.js';
	import type { Id } from '$convex/_generated/dataModel.js';
	import logo from '$lib/assets/logo.svg';
	import AudioSourceChooser, {
		type AudioSourceSelection
	} from '$lib/components/AudioSourceChooser.svelte';
	import SessionHistory from '$lib/components/SessionHistory.svelte';
	import Settings from '$lib/components/Settings.svelte';
	import UserBadge from '$lib/components/auth/UserBadge.svelte';

	interface Props {
		audioSource: AudioSourceSelection;
		dim?: boolean;
		launch: () => void;
		onSessionSelect?: (sessionId: Id<'sessions'>) => void;
	}

	// Get current user data
	const currentUserResponse = useQuery(api.auth.getCurrentUser, {});
	let user = $derived(currentUserResponse.data);

	let { audioSource = $bindable(), dim = false, launch, onSessionSelect }: Props = $props();
	let isHistoryOpen = $state(false);
	let isSettingsOpen = $state(false);

	function openHistory() {
		isHistoryOpen = true;
	}

	function closeHistory() {
		isHistoryOpen = false;
	}

	function openSettings() {
		isSettingsOpen = true;
	}

	function closeSettings() {
		isSettingsOpen = false;
	}

	function handleSessionSelect(sessionId: Id<'sessions'>) {
		onSessionSelect?.(sessionId);
	}
</script>

<main class="flex-1 flex flex-col" style="height: calc(100vh - 96px);">
	<div
		class="h-full flex flex-col items-center p-6 text-center transition-opacity duration-500"
		class:opacity-0={dim}
	>
		<!-- User Badge - Mobile: stacked above logo, Desktop: badge in top right -->
		{#if user}
			<!-- Mobile: stacked layout -->
			<div class="w-full mb-4 sm:hidden">
				<UserBadge {user} layout="stacked" />
			</div>
			<!-- Desktop: badge layout -->
			<div class="hidden sm:block absolute top-4 right-4 z-20">
				<UserBadge {user} layout="badge" />
			</div>
		{/if}

		<!-- Logo -->
		<div
			class="flex-1 flex items-center justify-center animate-pulse min-h-0 w-full max-h-1/3 py-4"
		>
			<img src={logo} alt="Doublecheck Logo" class="max-h-full object-contain" />
		</div>

		<!-- Title & Subtitle -->
		<div class="flex-shrink-0 py-4">
			<h1
				class="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-geist font-semibold text-app-primary mb-3 leading-tight w-full"
			>
				<span class="whitespace-wrap">Double<wbr /><span class="color-gray-800">check</span></span>
			</h1>
			<p class="text-gray-400 font-afacad text-lg mb-4 max-w-xs mx-auto">
				Instant fact checking for your pocket.
			</p>
		</div>

		<!-- Audio source chooser -->
		<div class="flex-shrink-0 mb-8">
			<AudioSourceChooser bind:value={audioSource} />
		</div>

		<!-- Start Button -->
		<div class="flex-shrink-0">
			<button
				onclick={launch}
				class="w-30 h-20 rounded-full bg-white hover:bg-gray-100 transition-all duration-300 hover:scale-105 hover:shadow-xl flex items-center justify-center shadow-lg cursor-pointer text-black font-afacad text-xl font-medium"
				aria-label="Start recording"
			>
				Start
			</button>
		</div>
	</div>
</main>

<footer class="absolute bottom-0 left-0 right-0">
	<!-- Bottom Navigation -->
	<nav class="w-full flex items-center justify-between p-6 bg-card-bg/30">
		<button
			onclick={openSettings}
			class="flex flex-col items-center opacity-50 gap-1 text-app-secondary hover:text-app-primary hover:opacity-100 transition-all cursor-pointer"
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
			onclick={openHistory}
			class="flex flex-col items-center opacity-50 gap-1 text-app-secondary hover:text-app-primary hover:opacity-100 transition-all cursor-pointer"
		>
			<svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
				<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
				<circle cx="12" cy="12" r="3"></circle>
			</svg>
			<span class="text-xs font-afacad">History</span>
		</button>
	</nav>
</footer>

<!-- Settings Sidebar -->
<Settings isOpen={isSettingsOpen} onClose={closeSettings} />

<!-- Session History Sidebar -->
<SessionHistory
	isOpen={isHistoryOpen}
	onClose={closeHistory}
	onSessionSelect={handleSessionSelect}
/>
