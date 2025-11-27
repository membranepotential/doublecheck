<script lang="ts">
  import { useDoubleCheckClient } from '$lib/client.svelte';
  import { modals } from '$lib/modals.svelte';
  import { authClient } from '$lib/auth-client';
  import logo from '$lib/assets/logo.svg';
  import Modal from './Modal.svelte';

  const client = useDoubleCheckClient();

  export interface Props {
    page?: 'sign-in' | 'sign-up';
  }

  let { page }: Props = $props();

  // Sign in/up form state
  let showSignIn = $derived(page == 'sign-in');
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
            onSuccess: () => {
              modals.close({ success: true });
            },
            onError: (ctx) => {
              alert(ctx.error.message);
            },
          },
        );
      } else {
        await authClient.signUp.email(
          { name, email, password },
          {
            onSuccess: () => {
              modals.close({ success: true });
            },
            onError: (ctx) => {
              alert(ctx.error.message);
            },
          },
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

  // Sign out function
  async function signOut() {
    const result = await authClient.signOut();
    if (result.error) {
      console.error('Sign out error:', result.error);
    }
    modals.close();
  }

  // Handle cancel
  function handleCancel() {
    modals.close();
  }
</script>

<Modal title={showSignIn ? 'Sign In' : 'Sign Up'} onClose={handleCancel}>
  {#if client.currentUser}
    <!-- User Profile View -->
    <div class="text-center">
      <!-- Logo -->
      <div class="mb-6 animate-pulse flex justify-center">
        <img src={logo} alt="Doublecheck Logo" class="h-16 object-contain" />
      </div>

      <!-- User Info -->
      <div class="mb-6">
        <h2
          class="text-2xl font-family-geist font-semibold text-app-primary mb-2"
        >
          {client.currentUser.name || client.currentUser.email}
        </h2>
      </div>

      <!-- Sign Out Button -->
      <button
        onclick={signOut}
        class="w-full bg-white hover:bg-gray-100 text-black font-family-afacad font-medium py-3 px-4 rounded transition-all duration-200 hover:scale-[1.02] hover:shadow-lg"
      >
        Sign out
      </button>
    </div>
  {:else}
    <!-- Auth Form View -->
    <div>
      <!-- Auth Form -->
      <form onsubmit={handlePasswordSubmit} class="space-y-4" autocomplete="on">
        {#if !showSignIn}
          <div>
            <label
              for="name"
              class="block text-sm text-app-primary font-family-afacad mb-1"
              >Name</label
            >
            <input
              id="name"
              name="name"
              type="text"
              bind:value={name}
              placeholder="Enter your name"
              autocomplete="name"
              required
              class="w-full bg-stone-800 border border-stone-700 text-stone-300 text-sm px-3 py-2 font-family-afacad rounded focus:ring-1 focus:ring-app-primary focus:border-app-primary transition-all"
            />
          </div>
        {/if}

        <div>
          <label
            for="email"
            class="block text-sm text-app-primary font-family-afacad mb-1"
            >Email</label
          >
          <input
            id="email"
            name="email"
            type="email"
            bind:value={email}
            placeholder="Enter your email"
            autocomplete="email"
            required
            class="w-full bg-stone-800 border border-stone-700 text-stone-300 text-sm px-3 py-2 font-family-afacad rounded focus:ring-1 focus:ring-app-primary focus:border-app-primary transition-all"
          />
        </div>

        <div>
          <label
            for="password"
            class="block text-sm text-app-primary font-family-afacad mb-1"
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
            class="w-full bg-stone-800 border border-stone-700 text-stone-300 text-sm px-3 py-2 font-family-afacad rounded focus:ring-1 focus:ring-app-primary focus:border-app-primary transition-all"
          />
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          class="mt-4 w-full bg-white hover:bg-gray-100 text-black font-family-afacad font-medium py-2 px-4 rounded transition-all duration-200 hover:scale-[1.02] hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
        >
          {#if isSubmitting}
            <span class="flex items-center justify-center gap-2">
              <svg
                class="w-4 h-4 animate-spin"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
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
        <p class="text-app-muted font-family-afacad text-sm">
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
  {/if}
</Modal>
