<script lang="ts">
	import { authClient } from '$lib/auth-client';
	import logo from '$lib/assets/logo.svg';

	// Sign in/up form state
	let showSignIn = $state(true);
	let name = $state('');
	let email = $state('');
	let password = $state('');
	let isSubmitting = $state(false);

	// Handle form submission
	async function handlePasswordSubmit(event: Event) {
		event.preventDefault();

		if (isSubmitting) return;
		isSubmitting = true;

		try {
			if (showSignIn) {
				await authClient.signIn.email(
					{ email, password },
					{
						onError: (ctx) => {
							alert(ctx.error.message);
						}
					}
				);
			} else {
				await authClient.signUp.email(
					{ name, email, password },
					{
						onError: (ctx) => {
							alert(ctx.error.message);
						}
					}
				);
			}
		} catch (error) {
			console.error('Authentication error:', error);
		} finally {
			isSubmitting = false;
		}
	}

	// Toggle between sign in and sign up
	function toggleSignMode() {
		showSignIn = !showSignIn;
		// Clear form fields when toggling
		name = '';
		email = '';
		password = '';
	}
</script>

<div class="min-h-screen bg-app-bg flex flex-col items-center justify-center p-6">
	<!-- Logo -->
	<div class="mb-8 animate-pulse">
		<img src={logo} alt="Doublecheck Logo" class="h-16 object-contain" />
	</div>

	<!-- Welcome Text -->
	<div class="text-center mb-8">
		<h1 class="text-3xl font-geist font-semibold text-app-primary mb-2">Doublecheck</h1>
	</div>

	<!-- Auth Form -->
	<div class="w-full max-w-md bg-card-bg rounded-lg border border-app-border p-6 shadow-lg">
		<h2 class="text-xl font-geist font-semibold text-app-primary text-center mb-6">
			{showSignIn ? 'Sign In' : 'Sign Up'}
		</h2>

		<form onsubmit={handlePasswordSubmit} class="space-y-4" autocomplete="on">
			{#if !showSignIn}
				<div>
					<label for="name" class="block text-sm text-app-primary font-afacad mb-1">Name</label>
					<input
						id="name"
						name="name"
						type="text"
						bind:value={name}
						placeholder="Enter your name"
						autocomplete="name"
						required
						class="w-full bg-stone-800 border border-stone-700 text-stone-300 text-sm px-3 py-2 font-afacad rounded focus:ring-1 focus:ring-app-primary focus:border-app-primary transition-all"
					/>
				</div>
			{/if}

			<div>
				<label for="email" class="block text-sm text-app-primary font-afacad mb-1">Email</label>
				<input
					id="email"
					name="email"
					type="email"
					bind:value={email}
					placeholder="Enter your email"
					autocomplete="email"
					required
					class="w-full bg-stone-800 border border-stone-700 text-stone-300 text-sm px-3 py-2 font-afacad rounded focus:ring-1 focus:ring-app-primary focus:border-app-primary transition-all"
				/>
			</div>

			<div>
				<label for="password" class="block text-sm text-app-primary font-afacad mb-1"
					>Password</label
				>
				<input
					id="password"
					name="password"
					type="password"
					bind:value={password}
					placeholder="Enter your password"
					autocomplete={showSignIn ? 'current-password' : 'new-password'}
					required
					class="w-full bg-stone-800 border border-stone-700 text-stone-300 text-sm px-3 py-2 font-afacad rounded focus:ring-1 focus:ring-app-primary focus:border-app-primary transition-all"
				/>
			</div>

			<button
				type="submit"
				disabled={isSubmitting}
				class="mt-4 w-full bg-white hover:bg-gray-100 text-black font-afacad font-medium py-2 px-4 rounded transition-all duration-200 hover:scale-[1.02] hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
			>
				{#if isSubmitting}
					<span class="flex items-center justify-center gap-2">
						<svg class="w-4 h-4 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
							<path
								stroke-linecap="round"
								stroke-linejoin="round"
								stroke-width="2"
								d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
							/>
						</svg>
						{showSignIn ? 'Signing in...' : 'Creating account...'}
					</span>
				{:else}
					{showSignIn ? 'Sign in' : 'Create account'}
				{/if}
			</button>
		</form>

		<div class="mt-6 text-center">
			<p class="text-app-muted font-afacad text-sm">
				{showSignIn ? "Don't have an account?" : 'Already have an account?'}
				<button
					type="button"
					onclick={toggleSignMode}
					class="ml-1 text-app-primary hover:text-white font-medium underline transition-colors"
				>
					{showSignIn ? 'Sign up' : 'Sign in'}
				</button>
			</p>
		</div>
	</div>
</div>
