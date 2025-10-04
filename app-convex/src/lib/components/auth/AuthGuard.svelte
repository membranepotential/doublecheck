<script lang="ts">
	import type { Snippet } from 'svelte';
	import { useAuth } from '@mmailaender/convex-better-auth-svelte/svelte';
	import AuthForm from './AuthForm.svelte';

	import type { User } from '$convex/auth';

	interface Props {
		currentUser: User | null;
		children: Snippet<[User]>;
	}

	let { currentUser, children }: Props = $props();

	// Auth state store
	const auth = useAuth();
	const isLoading = $derived(auth.isLoading && !currentUser);
	const isAuthenticated = $derived(auth.isAuthenticated);
	$inspect(isLoading, 'isLoading');
	$inspect(isAuthenticated, 'isAuthenticated');
</script>

{#if isLoading}
	<!-- Loading State -->
	<div class="min-h-screen bg-app-bg flex flex-col items-center justify-center">
		<div class="flex flex-col items-center gap-4">
			<div
				class="w-8 h-8 border-2 border-app-primary border-t-transparent rounded-full animate-spin"
			></div>
			<div class="text-app-muted font-afacad">Loading...</div>
		</div>
	</div>
{:else if !isAuthenticated}
	<!-- Not Authenticated - Show Auth Form -->
	<AuthForm />
{:else}
	<!-- Authenticated - Show Content -->
	<div class="h-screen bg-app-bg flex flex-col">
		{@render children(currentUser!)}
	</div>
{/if}
