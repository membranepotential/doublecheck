<script lang="ts">
	import { useConvexClient, useQuery } from 'convex-svelte';
	import { onMount } from 'svelte';

	import { connectAudioSocket } from '$lib/audio.js';
	import { api } from '../convex/_generated/api.js';
	import type { Id } from '../convex/_generated/dataModel.js';

	let sessionId = $state<Id<'sessions'>>();

	onMount(async () => {
		const client = useConvexClient();
		sessionId = await client.action(api.session.create, {});
	});

	const query = $derived(sessionId ? useQuery(api.session.get, { session: sessionId }) : null);
	$effect(() => {
		if (query && !query.isLoading && query.data) {
			console.log(query.data);
			const socket = connectAudioSocket(query.data.websocket);
			return () => {
				socket.disconnect();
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
