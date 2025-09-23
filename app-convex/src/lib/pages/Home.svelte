<script lang="ts">
	import logo from '$lib/assets/logo.svg';
	import AudioSourceChooser, {
		type AudioSourceSelection
	} from '$lib/components/AudioSourceChooser.svelte';

	interface Props {
		audioSource: AudioSourceSelection;
		dim?: boolean;
		launch: () => void;
	}

	let { audioSource = $bindable(), dim = false, launch }: Props = $props();
</script>

<main class="flex-1 flex flex-col">
	<div
		class="flex-1 flex flex-col items-center justify-center p-6 text-center transition-opacity duration-500"
		class:opacity-0={dim}
	>
		<!-- Logo -->
		<div class="mb-8 animate-pulse">
			<img src={logo} alt="Doublecheck Logo" width="88" height="112" />
		</div>

		<!-- Title & Subtitle -->
		<h1 class="text-7xl font-geist font-semibold text-app-primary mb-3">
			Double<span class="color-gray-800">check</span>
		</h1>
		<p class="text-gray-400 font-afacad text-lg mb-8 max-w-xs">
			Instant fact checking for your pocket.
		</p>

		<!-- Audio source chooser -->
		<div class="mb-16">
			<AudioSourceChooser bind:value={audioSource} />
		</div>

		<!-- Start Button -->
		<div class="mb-2">
			<button
				onclick={launch}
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
</main>
