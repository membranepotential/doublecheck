<script lang="ts">
	import { useConvexClient, useQuery } from 'convex-svelte';

	import { connectAudioSocket } from '$lib/audio.js';
	import { api } from '../convex/_generated/api.js';
	import type { Id } from '../convex/_generated/dataModel.js';

	const client = useConvexClient();
	let sessionId = $state<Id<'sessions'>>();

	async function launchSession() {
		sessionId = await client.action(api.session.create, {});
	}

	async function stopSession() {
		if (sessionId) {
			await client.action(api.session.stop, { session: sessionId });
		}
	}

	const query = $derived(sessionId ? useQuery(api.session.view, { session: sessionId }) : null);
	const websocket = $derived(
		query && !query.isLoading && query.data && query.data.state == 'running'
			? query.data?.transcription.websocket
			: null
	);

	let audioConnection = $state<any>(null);
	$effect(() => {
		if (websocket) {
			audioConnection = connectAudioSocket(sessionId!, websocket);
			return () => {
				audioConnection?.disconnect();
				audioConnection = null;
			};
		}
	});
</script>

<div>
	<audio controls>
		<source src="audio-example.mp3" type="audio/mpeg" />
	</audio>
</div>
{#if query === null}
	<button onclick={launchSession}>Launch Session</button>
{:else if query.isLoading}
	<p>Loading...</p>
{:else if query.error}
	<p class="error">Error: {query.error.message}</p>
{:else}
	{#if query.data?.state == 'running'}
		<button onclick={stopSession}>Stop Session</button>
	{:else}
		<p>Session has been stopped.</p>
	{/if}

	<ul>
		{#each Object.entries(query.data?.topics ?? {}) as [topic, statements]}
			<li>
				<strong>{topic}</strong>
				<ul>
					{#each statements as statement}
						<li>{statement.claim}</li>
					{/each}
				</ul>
			</li>
		{/each}
	</ul>
{/if}
