<script lang="ts">
	import { api } from '$convex/_generated/api.js';
	import { authClient } from '$lib/auth-client';
	import { useQuery } from 'convex-svelte';

	import type { User } from '$convex/auth';

	interface Props {
		user: User;
		layout?: 'badge' | 'stacked';
	}

	let { user, layout = 'badge' }: Props = $props();

	let balanceResponse = useQuery(api.credit.balance, {});
	let balance = $derived(balanceResponse.data);

	// Sign out function
	async function signOut() {
		const result = await authClient.signOut();
		if (result.error) {
			console.error('Sign out error:', result.error);
		}
	}
</script>

{#if layout === 'stacked'}
	<!-- Stacked Layout: username left, sign out button right -->
	<div class="w-full flex items-center justify-between">
		<!-- User info -->
		<div class="text-left">
			<div class="text-md text-app-primary font-afacad font-medium">
				{user?.name || user?.email}
			</div>
			<div class="text-sm text-app-secondary font-afacad">
				{balance ?? 0} credits
			</div>
		</div>

		<!-- Sign out button -->
		<button
			onclick={signOut}
			class="flex items-center gap-1 opacity-50 text-app-secondary hover:text-app-primary hover:opacity-100 transition-all cursor-pointer"
			title="Sign out"
		>
			<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
				<path
					stroke-linecap="round"
					stroke-linejoin="round"
					stroke-width="2"
					d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
				/>
			</svg>
			<span class="text-sm font-afacad">Sign out</span>
		</button>
	</div>
{:else}
	<!-- Badge Layout: right aligned two row layout -->
	<div class="bg-card-bg/80 backdrop-blur-sm rounded-lg px-3 py-3">
		<!-- User info -->
		<div class="text-right mb-2">
			<div class="text-md text-app-primary font-afacad font-medium">
				{user?.name || user?.email}
			</div>
			<div class="text-sm text-app-secondary font-afacad">
				{balance ?? 0} credits
			</div>
		</div>

		<!-- Sign out button -->
		<button
			onclick={signOut}
			class="w-full flex items-end justify-end gap-1 opacity-50 text-app-secondary hover:text-app-primary hover:opacity-100 transition-all cursor-pointer"
			title="Sign out"
		>
			<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
				<path
					stroke-linecap="round"
					stroke-linejoin="round"
					stroke-width="2"
					d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
				/>
			</svg>
			<span class="text-sm font-afacad">Sign out</span>
		</button>
	</div>
{/if}
