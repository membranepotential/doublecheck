<script lang="ts">
	import { useConvexClient, useQuery } from 'convex-svelte';
	import { onMount } from 'svelte';

	import { connectAudioSocket } from '$lib/audio.js';
	import LoadingAnimation from '$lib/components/LoadingAnimation.svelte';
	import ResultRow from '$lib/components/ResultRow.svelte';
	import { api } from '../convex/_generated/api.js';
	import type { Id } from '../convex/_generated/dataModel.js';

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
			class="flex items-center justify-between p-4 bg-card-bg/50 backdrop-blur border-b border-gray-300"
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
				<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
					<path
						stroke-linecap="round"
						stroke-linejoin="round"
						stroke-width="2"
						d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
					/>
				</svg>
				<span class="font-afacad font-medium">
					{checksFound}
					{checksFound === 1 ? 'check' : 'checks'}
				</span>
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
			<div class="flex-1 flex flex-col items-center justify-center p-6 text-center">
				<!-- Logo -->
				<div class="mb-8">
					<svg
						width="88"
						height="112"
						viewBox="0 0 88 112"
						fill="none"
						xmlns="http://www.w3.org/2000/svg"
					>
						<g style="mix-blend-mode:lighten" filter="url(#filter0_g_3_53)">
							<path
								d="M85.6836 96.0047C85.6944 97.4947 84.7895 99.0842 82.7632 100.686C80.7493 102.278 77.7665 103.763 73.9878 105.039C66.4407 107.585 55.9377 109.22 44.2785 109.304C32.6194 109.388 22.0938 107.905 14.5108 105.468C10.714 104.248 7.71011 102.805 5.67343 101.243C3.6242 99.6701 2.69652 98.0938 2.68576 96.6038C2.67501 95.1138 3.57983 93.5243 5.60615 91.9225C7.62006 90.3305 10.6028 88.8451 14.3816 87.57C21.9286 85.0233 32.4317 83.3888 44.0908 83.3046C55.75 83.2205 66.2756 84.7032 73.8586 87.1406C77.6553 88.361 80.6593 89.8033 82.6959 91.366C84.7452 92.9384 85.6728 94.5147 85.6836 96.0047Z"
								stroke="#238259"
								stroke-width="2"
							/>
						</g>
						<g style="mix-blend-mode:lighten" filter="url(#filter1_g_3_53)">
							<path
								d="M85.5753 81.0051C85.5861 82.4952 84.6813 84.0847 82.6549 85.6865C80.641 87.2785 77.6583 88.7639 73.8795 90.039C66.3324 92.5856 55.8294 94.2202 44.1702 94.3044C32.5111 94.3885 21.9855 92.9058 14.4025 90.4684C10.6057 89.2479 7.60183 87.8057 5.56515 86.243C3.51592 84.6705 2.58824 83.0943 2.57749 81.6043C2.56673 80.1143 3.47156 78.5247 5.49787 76.9229C7.51178 75.3309 10.4946 73.8455 14.2733 72.5704C21.8204 70.0238 32.3234 68.3892 43.9826 68.305C55.6417 68.2209 66.1673 69.7036 73.7503 72.1411C77.5471 73.3615 80.551 74.8037 82.5877 76.3664C84.6369 77.9389 85.5646 79.5151 85.5753 81.0051Z"
								stroke="#238259"
								stroke-width="2"
							/>
						</g>
						<g style="mix-blend-mode:lighten" filter="url(#filter2_g_3_53)">
							<path
								d="M85.4598 65.0056C85.4706 66.4956 84.5658 68.0851 82.5395 69.6869C80.5255 71.2789 77.5428 72.7644 73.764 74.0394C66.217 76.5861 55.7139 78.2206 44.0548 78.3048C32.3956 78.389 21.8701 76.9062 14.287 74.4688C10.4903 73.2484 7.48635 71.8061 5.44967 70.2434C3.40044 68.671 2.47276 67.0947 2.46201 65.6047C2.45125 64.1147 3.35608 62.5252 5.38239 60.9233C7.39631 59.3314 10.3791 57.8459 14.1578 56.5708C21.7049 54.0242 32.2079 52.3896 43.8671 52.3055C55.5262 52.2213 66.0518 53.7041 73.6348 56.1415C77.4316 57.3619 80.4355 58.8041 82.4722 60.3669C84.5214 61.9393 85.4491 63.5156 85.4598 65.0056Z"
								stroke="#238259"
								stroke-width="2"
							/>
						</g>
						<g style="mix-blend-mode:lighten" filter="url(#filter3_g_3_53)">
							<path
								d="M85.0989 15.0069C85.1096 16.4969 84.2048 18.0864 82.1785 19.6882C80.1646 21.2802 77.1818 22.7656 73.403 24.0407C65.856 26.5873 55.353 28.2219 43.6938 28.3061C32.0346 28.3902 21.5091 26.9075 13.9261 24.4701C10.1293 23.2496 7.12539 21.8074 5.08871 20.2447C3.03948 18.6723 2.1118 17.096 2.10105 15.606C2.09029 14.116 2.99512 12.5265 5.02143 10.9246C7.03534 9.33266 10.0181 7.84719 13.7969 6.57209C21.3439 4.02547 31.847 2.39091 43.5061 2.30675C55.1653 2.22259 65.6908 3.70536 73.2739 6.14276C77.0706 7.36317 80.0745 8.80543 82.1112 10.3681C84.1605 11.9406 85.0881 13.5168 85.0989 15.0069Z"
								stroke="#238259"
								stroke-width="2"
							/>
						</g>
						<g style="mix-blend-mode:lighten" filter="url(#filter4_g_3_53)">
							<path
								d="M85.3226 46.006C85.3321 47.325 84.4657 48.7806 82.4276 50.277C80.4122 51.7568 77.426 53.1395 73.6421 54.3269C66.0867 56.6977 55.5753 58.2211 43.9103 58.3053C32.2453 58.3895 21.7131 57.0181 14.1242 54.7565C10.3236 53.6239 7.31771 52.2844 5.28117 50.8339C3.22167 49.367 2.33431 47.9241 2.32479 46.6051C2.31526 45.2862 3.1817 43.8306 5.21981 42.3341C7.2352 40.8544 10.2214 39.4716 14.0053 38.2843C21.5607 35.9134 32.0721 34.3901 43.7371 34.3059C55.4021 34.2217 65.9343 35.5931 73.5232 37.8547C77.3238 38.9873 80.3297 40.3267 82.3662 41.7773C84.4257 43.2441 85.3131 44.6871 85.3226 46.006Z"
								stroke="#E76161"
								stroke-width="2"
							/>
						</g>
						<g style="mix-blend-mode:lighten" filter="url(#filter5_g_3_53)">
							<path
								d="M85.1999 29.0065C85.2095 30.3255 84.343 31.7811 82.3049 33.2775C80.2895 34.7573 77.3033 36.14 73.5195 37.3274C65.964 39.6982 55.4527 41.2216 43.7876 41.3058C32.1226 41.39 21.5904 40.0185 14.0015 37.757C10.2009 36.6244 7.19503 35.2849 5.15849 33.8344C3.09899 32.3675 2.21163 30.9246 2.2021 29.6056C2.19258 28.2867 3.05902 26.8311 5.09713 25.3346C7.11252 23.8548 10.0987 22.4721 13.8826 21.2848C21.4381 18.9139 31.9494 17.3906 43.6144 17.3064C55.2794 17.2222 65.8116 18.5936 73.4006 20.8551C77.2011 21.9878 80.207 23.3272 82.2436 24.7777C84.3031 26.2446 85.1904 27.6876 85.1999 29.0065Z"
								stroke="#E76161"
								stroke-width="2"
							/>
						</g>
						<defs>
							<filter
								id="filter0_g_3_53"
								x="0.685669"
								y="81.3012"
								width="86.998"
								height="30.0061"
								filterUnits="userSpaceOnUse"
								color-interpolation-filters="sRGB"
							>
								<feFlood flood-opacity="0" result="BackgroundImageFix" />
								<feBlend mode="normal" in="SourceGraphic" in2="BackgroundImageFix" result="shape" />
								<feTurbulence type="fractalNoise" baseFrequency="2 2" numOctaves="3" seed="3465" />
								<feDisplacementMap
									in="shape"
									scale="2"
									xChannelSelector="R"
									yChannelSelector="G"
									result="displacedImage"
									width="100%"
									height="100%"
								/>
								<feMerge result="effect1_texture_3_53">
									<feMergeNode in="displacedImage" />
								</feMerge>
							</filter>
							<filter
								id="filter1_g_3_53"
								x="0.577393"
								y="66.3016"
								width="86.998"
								height="30.0061"
								filterUnits="userSpaceOnUse"
								color-interpolation-filters="sRGB"
							>
								<feFlood flood-opacity="0" result="BackgroundImageFix" />
								<feBlend mode="normal" in="SourceGraphic" in2="BackgroundImageFix" result="shape" />
								<feTurbulence type="fractalNoise" baseFrequency="2 2" numOctaves="3" seed="3465" />
								<feDisplacementMap
									in="shape"
									scale="2"
									xChannelSelector="R"
									yChannelSelector="G"
									result="displacedImage"
									width="100%"
									height="100%"
								/>
								<feMerge result="effect1_texture_3_53">
									<feMergeNode in="displacedImage" />
								</feMerge>
							</filter>
							<filter
								id="filter2_g_3_53"
								x="0.461914"
								y="50.3021"
								width="86.998"
								height="30.0061"
								filterUnits="userSpaceOnUse"
								color-interpolation-filters="sRGB"
							>
								<feFlood flood-opacity="0" result="BackgroundImageFix" />
								<feBlend mode="normal" in="SourceGraphic" in2="BackgroundImageFix" result="shape" />
								<feTurbulence type="fractalNoise" baseFrequency="2 2" numOctaves="3" seed="3465" />
								<feDisplacementMap
									in="shape"
									scale="2"
									xChannelSelector="R"
									yChannelSelector="G"
									result="displacedImage"
									width="100%"
									height="100%"
								/>
								<feMerge result="effect1_texture_3_53">
									<feMergeNode in="displacedImage" />
								</feMerge>
							</filter>
							<filter
								id="filter3_g_3_53"
								x="0.100952"
								y="0.303345"
								width="86.998"
								height="30.0061"
								filterUnits="userSpaceOnUse"
								color-interpolation-filters="sRGB"
							>
								<feFlood flood-opacity="0" result="BackgroundImageFix" />
								<feBlend mode="normal" in="SourceGraphic" in2="BackgroundImageFix" result="shape" />
								<feTurbulence type="fractalNoise" baseFrequency="2 2" numOctaves="3" seed="3465" />
								<feDisplacementMap
									in="shape"
									scale="2"
									xChannelSelector="R"
									yChannelSelector="G"
									result="displacedImage"
									width="100%"
									height="100%"
								/>
								<feMerge result="effect1_texture_3_53">
									<feMergeNode in="displacedImage" />
								</feMerge>
							</filter>
							<filter
								id="filter4_g_3_53"
								x="0.324707"
								y="32.3022"
								width="86.998"
								height="28.0067"
								filterUnits="userSpaceOnUse"
								color-interpolation-filters="sRGB"
							>
								<feFlood flood-opacity="0" result="BackgroundImageFix" />
								<feBlend mode="normal" in="SourceGraphic" in2="BackgroundImageFix" result="shape" />
								<feTurbulence type="fractalNoise" baseFrequency="2 2" numOctaves="3" seed="3465" />
								<feDisplacementMap
									in="shape"
									scale="2"
									xChannelSelector="R"
									yChannelSelector="G"
									result="displacedImage"
									width="100%"
									height="100%"
								/>
								<feMerge result="effect1_texture_3_53">
									<feMergeNode in="displacedImage" />
								</feMerge>
							</filter>
							<filter
								id="filter5_g_3_53"
								x="0.202026"
								y="15.3027"
								width="86.998"
								height="28.0067"
								filterUnits="userSpaceOnUse"
								color-interpolation-filters="sRGB"
							>
								<feFlood flood-opacity="0" result="BackgroundImageFix" />
								<feBlend mode="normal" in="SourceGraphic" in2="BackgroundImageFix" result="shape" />
								<feTurbulence type="fractalNoise" baseFrequency="2 2" numOctaves="3" seed="3465" />
								<feDisplacementMap
									in="shape"
									scale="2"
									xChannelSelector="R"
									yChannelSelector="G"
									result="displacedImage"
									width="100%"
									height="100%"
								/>
								<feMerge result="effect1_texture_3_53">
									<feMergeNode in="displacedImage" />
								</feMerge>
							</filter>
						</defs>
					</svg>
				</div>

				<!-- Title & Subtitle -->
				<h1 class="text-6xl font-geist font-semibold text-app-primary mb-3">
					Fact<span class="font-bold color-gray-300">buddy</span>
				</h1>
				<p class="text-gray-400 font-afacad text-lg mb-16 max-w-xs">
					Instant fact checking for your pocket.
				</p>

				<!-- Start Button -->
				<div class="mb-8">
					<p class="text-app-secondary font-afacad text-base pb-2 mb-6">Press to start</p>
					<button
						onclick={launchSession}
						class="w-20 h-20 rounded-full bg-accent-600 hover:bg-accent-500 transition-colors flex items-center justify-center shadow-lg"
						aria-label="Start recording"
					>
						<div class="w-32 h-32 flex items-center justify-center rounded-full bg-white">
							<svg
								width="40"
								height="40"
								viewBox="0 0 26 26"
								fill="none"
								xmlns="http://www.w3.org/2000/svg"
							>
								<path
									d="M13.9229 2.69391C14.0329 2.71577 14.1345 2.76989 14.2139 2.84918L23.9639 12.5992C24.0699 12.7055 24.1298 12.8494 24.1299 12.9996C24.1299 13.1499 24.07 13.2945 23.9639 13.4009L14.2139 23.1509C14.1345 23.2302 14.0329 23.2843 13.9229 23.3062C13.813 23.328 13.6992 23.3168 13.5957 23.274C13.492 23.2311 13.4032 23.1583 13.3408 23.065C13.2784 22.9717 13.2452 22.8618 13.2451 22.7496V18.4429H4.875C4.50907 18.4429 4.15823 18.2973 3.89941 18.0386C3.64057 17.7798 3.49512 17.4281 3.49512 17.0621V8.93707C3.49523 8.57118 3.64068 8.22022 3.89941 7.96149C4.15823 7.70279 4.50905 7.55719 4.875 7.55719H13.2451V3.24957C13.2453 3.13755 13.2785 3.02824 13.3408 2.93512C13.4032 2.84185 13.492 2.76906 13.5957 2.72614C13.6992 2.68334 13.813 2.67212 13.9229 2.69391ZM14.3799 8.12457C14.3799 8.27514 14.3203 8.42045 14.2139 8.52692C14.1074 8.63322 13.9629 8.69293 13.8125 8.69293H4.875C4.81018 8.69293 4.74803 8.71845 4.70215 8.76422C4.65634 8.81002 4.63 8.87231 4.62988 8.93707V17.0621C4.62988 17.127 4.65624 17.19 4.70215 17.2359C4.74803 17.2816 4.8102 17.3072 4.875 17.3072H13.8125C13.963 17.3072 14.1074 17.3669 14.2139 17.4732C14.3202 17.5796 14.3798 17.7242 14.3799 17.8746V21.3785L14.4512 21.3082L22.7295 13.0298L22.7588 12.9996L14.3799 4.62067V8.12457Z"
									fill="black"
									stroke="black"
									stroke-width="0.0833333"
								/>
							</svg>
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
				<div class="space-y-4">
					{#each query?.data?.statements ?? [] as statement}
						<ResultRow {statement} />
					{/each}
				</div>
			</div>

			<!-- Recording Controls
			<div class="p-4 bg-card-bg/50 backdrop-blur border-t border-app-border">
				<div class="flex items-center justify-center">
					<button
						onclick={stopRecording}
						class="w-16 h-16 rounded-full bg-accent-600 hover:bg-accent-500 transition-colors flex items-center justify-center shadow-lg"
						aria-label="Stop recording"
					>
						<div class="w-5 h-5 bg-white rounded-sm"></div>
					</button>
				</div>
			</div> -->
		{/if}
	</main>
</div>
