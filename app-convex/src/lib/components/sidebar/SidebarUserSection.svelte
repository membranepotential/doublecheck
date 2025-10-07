<script lang="ts">
	import type { User } from '$convex/auth';
	import { authClient } from '$lib/auth-client';

	interface Props {
		currentUser: User | null;
		userInitials: string;
		balance: number | null | undefined;
		onAuthClick: () => void;
	}

	let { currentUser, userInitials, balance, onAuthClick }: Props = $props();

	async function signOut() {
		const result = await authClient.signOut();
		if (result.error) {
			console.error('Sign out error:', result.error);
		}
	}
</script>

<div class="border-t border-stone-800 p-4">
	{#if currentUser}
		<div class="space-y-3">
			<div class="flex items-center gap-3">
				<div
					class="w-8 h-8 rounded-full bg-white flex items-center justify-center text-black font-geist font-semibold text-sm flex-shrink-0"
				>
					{userInitials}
				</div>
				<div class="flex-1 min-w-0">
					<div class="text-sm text-white font-afacad font-medium truncate">
						{currentUser.name || currentUser.email}
					</div>
					<div class="text-sm text-stone-400 font-afacad">{balance ?? 0} credits</div>
				</div>
			</div>
			<button
				onclick={signOut}
				class="w-full bg-stone-800 hover:bg-stone-700 text-stone-300 font-afacad text-sm py-2 px-3 rounded transition-colors flex items-center justify-center gap-2"
			>
				<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
					<path
						stroke-linecap="round"
						stroke-linejoin="round"
						stroke-width="2"
						d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
					/>
				</svg>
				Sign out
			</button>
		</div>
	{:else}
		<button
			onclick={onAuthClick}
			class="w-full bg-white hover:bg-gray-100 text-black font-afacad font-medium py-2 px-4 rounded transition-all duration-200"
		>
			Sign in / Sign up
		</button>
	{/if}
</div>
