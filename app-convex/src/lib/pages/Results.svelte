<script lang="ts">
	import { useQuery } from 'convex-svelte';
	import { flip } from 'svelte/animate';
	import { quintOut } from 'svelte/easing';
	import { fly } from 'svelte/transition';

	import { api } from '$convex/_generated/api.js';
	import type { Id } from '$convex/_generated/dataModel.js';

	import { AudioSessionManager } from '$lib/audioSession.svelte';
	import type { AudioSourceSelection } from '$lib/components/AudioSourceChooser.svelte';
	import AudioWaveform from '$lib/components/AudioWaveform.svelte';
	import CaptionTicker from '$lib/components/CaptionTicker.svelte';
	import ElapsedTimeClock from '$lib/components/ElapsedTimeClock.svelte';
	import FactCounter from '$lib/components/FactCounter.svelte';
	import LoadingAnimation from '$lib/components/LoadingAnimation.svelte';
	// import PopularTopics from '$lib/components/PopularTopics.svelte';
	import ResultRow from '$lib/components/ResultRow.svelte';
	import { untrack } from 'svelte';
	import type { User } from '$convex/auth';

	interface Props {
		sessionId: Id<'sessions'>;
		audioSource: AudioSourceSelection;
		onReady?: () => void;
		stop: () => void;
	}

	let { sessionId, audioSource, onReady, stop }: Props = $props();

	const query = useQuery(api.session.view, { session: sessionId });
	const session = $derived(!query.isLoading ? query.data : null);
	const statements = $derived(session ? session.statements : []);

	const sessionState = $derived(session ? (session.stopped ? 'stopped' : 'running') : 'loading');
	const sessionStartTime = $derived(session ? session._creationTime : Date.now());
	const websocket = $derived(
		session && sessionState === 'running' ? session.transcription.websocket : null
	);

	let waveform = $state<AudioWaveform>();
	const audioSessionManager = new AudioSessionManager();

	audioSessionManager.addEventListener('connected', () => {
		onReady?.();
	});

	$effect(() => {
		if (sessionState === 'running' && audioSource) {
			return untrack(() => {
				audioSessionManager.setSource(audioSource);
				return () => {
					audioSessionManager.close();
				};
			});
		}
	});

	$effect(() => {
		if (sessionState === 'running' && audioSessionManager.audioSource) {
			audioSessionManager.audioSource.addEventListener('level', (event) => {
				const level = (event as MessageEvent).data;
				waveform?.addLevel(level.level);
			});

			// When audio ends, keep adding zero levels to simulate silence
			let intervalId: ReturnType<typeof setInterval>;
			audioSessionManager.audioSource.addEventListener('ended', () => {
				intervalId = setInterval(() => {
					if (waveform) {
						waveform.addLevel(0);
					}
				}, 200);
			});

			return () => {
				if (intervalId) {
					clearInterval(intervalId);
				}
			};
		}
	});

	$effect(() => {
		if (sessionState === 'running' && websocket) {
			return untrack(() => {
				audioSessionManager.connect(websocket, sessionId);
				return () => {
					audioSessionManager.disconnect();
				};
			});
		}
	});
</script>

<header
	class="grid grid-cols-3 items-center p-4 bg-card-bg/50 backdrop-blur border-b border-gray-600"
>
	<!-- Left: Back Button -->
	<div class="flex items-center justify-start">
		<button
			onclick={stop}
			class="flex items-center gap-2 text-app-secondary hover:text-app-primary transition-colors cursor-pointer"
			aria-label="Stop session and go back"
		>
			<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
				<polyline points="15 18 9 12 15 6"></polyline>
			</svg>
		</button>
	</div>

	<!-- Center: Heading -->
	<div class="flex items-center justify-center">
		<div class="flex items-center gap-1.5 text-app-primary">
			<span class="font-afacad font-medium"> Doublecheck </span>
		</div>
	</div>

	<!-- Right: Volume and Timer -->
	<div class="flex items-center justify-end gap-6 h-full">
		{#if sessionState === 'running'}
			<AudioWaveform barCount={5} bind:this={waveform} />
			<ElapsedTimeClock startTime={sessionStartTime} />
		{:else if sessionState === 'stopped'}
			<!-- TODO: Toolbar for stopped session -->
		{/if}
	</div>
</header>

{#if sessionState === 'running'}
	<!-- Caption Ticker -->
	<CaptionTicker {sessionId} />
{/if}

<main class="flex-1 flex flex-col overflow-y-scroll">
	{#if !statements.length}
		<!-- Empty State with Loading Animation -->
		<div class="flex-1 flex flex-col items-center justify-center p-6 bg-[#070e0e]">
			<!-- Loading Animation -->
			<LoadingAnimation />
		</div>
	{:else}
		<!-- Results State -->
		<div class="flex-1 p-4">
			<!-- Mobile: Single Column, Desktop: Two Columns -->
			<div class="lg:grid lg:grid-cols-3 lg:gap-6">
				<!-- Results Rows - Left Column -->
				<div class="lg:col-span-2">
					<div class="space-y-4">
						{#each statements as statement, index (statement._id)}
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
						<!-- <PopularTopics {statements} /> -->
					</div>
				</div>
			</div>
		</div>
	{/if}
</main>
