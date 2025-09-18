<script lang="ts">
	import { useConvexClient, useQuery } from 'convex-svelte';
	import { onDestroy, onMount } from 'svelte';
	import { api } from '../convex/_generated/api.js';
	import type { Id } from '../convex/_generated/dataModel.js';

	function getMicrophone() {
		return window.navigator.mediaDevices.getUserMedia({ video: false, audio: true });
	}

	function connectToAudioSocket(url: string) {
		console.log('Connecting to WebSocket at', url);

		const socket = new WebSocket(url);
		socket.binaryType = 'arraybuffer';

		socket.onopen = () => {
			console.log('WebSocket connection established');

			getMicrophone()
				.then((stream) => {
					console.log('Microphone access granted');
				})
				.catch((err) => {
					console.error('Error accessing microphone:', err);
				});
		};

		socket.onmessage = (event) => {
			console.log('Received message:', event.data);
		};

		socket.onerror = (error) => {
			console.error('WebSocket error:', error);
		};

		socket.onclose = () => {
			console.log('WebSocket connection closed');
		};

		return socket;
	}

	let sessionId = $state<Id<'sessions'>>();

	onMount(async () => {
		const client = useConvexClient();
		sessionId = await client.action(api.session.create, {});
	});

	const query = $derived(sessionId ? useQuery(api.session.get, { session: sessionId }) : null);
	$effect(() => {
		if (query && !query.isLoading && query.data) {
			console.log(query.data);
			const socket = connectToAudioSocket(query.data.websocket);
			return () => {
				socket.close();
			};
		}
	});
</script>

{#if query === null || query.isLoading}
	Launching session...
{:else if query.error}
	<p class="error">Error: {query.error.message}</p>
{:else}
	<ul>
		{#each Object.entries(query.data?.topics ?? {}) as [topic, statements]}
			<li>
				<strong>{topic}</strong>
				<ul>
					{#each statements as statement}
						<li>{statement}</li>
					{/each}
				</ul>
			</li>
		{/each}
	</ul>
{/if}
