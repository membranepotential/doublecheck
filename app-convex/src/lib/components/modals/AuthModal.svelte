<script lang="ts">
  import { authClient } from '$lib/auth-client';
  import Button from '$lib/components/Button.svelte';
  import { modals } from '$lib/modals.svelte';
  import Input from './Input.svelte';
  import Modal from './Modal.svelte';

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
  let error = $state('');

  // Handle form submission
  async function handlePasswordSubmit(event: Event) {
    event.preventDefault();
    error = '';

    if (isSubmitting) return;
    isSubmitting = true;

    try {
      if (showSignIn) {
        await authClient.signIn.email(
          { email, password },
          {
            onSuccess: () => {
              modals.close({ success: true, action: 'signIn' });
            },
            onError: (ctx) => {
              error = ctx.error.message;
            },
          },
        );
      } else {
        await authClient.signUp.email(
          { name, email, password },
          {
            onSuccess: () => {
              modals.close({ success: true, action: 'signUp' });
            },
            onError: (ctx) => {
              error = ctx.error.message;
            },
          },
        );
      }
    } catch (err) {
      error = 'An unexpected error occurred';
      console.error('Authentication error:', err);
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
    error = '';
  }

  // Handle cancel
  function handleCancel() {
    modals.close({ success: false });
  }
</script>

<Modal title={showSignIn ? 'Sign In' : 'Sign Up'} onClose={handleCancel}>
  <div>
    <form
      onsubmit={handlePasswordSubmit}
      class="flex flex-col gap-4"
      autocomplete="on"
    >
      {#if !showSignIn}
        <Input
          bind:value={name}
          id="name"
          name="name"
          type="text"
          label="Name"
          placeholder="Enter your name"
          autocomplete="name"
          required
          class="focus-first"
        />
      {/if}

      <Input
        bind:value={email}
        id="email"
        name="email"
        type="email"
        label="Email"
        placeholder="Enter your email"
        autocomplete="email"
        required
        class="focus-first"
      />

      <Input
        bind:value={password}
        id="password"
        name="password"
        type="password"
        label="Password"
        placeholder="Enter your password"
        autocomplete={showSignIn ? 'current-password' : 'new-password'}
        required
      />

      <div
        class="w-full text-red-400 text-sm font-family-afacad overflow-hidden transition-all duration-300 ease-in-out"
        class:max-h-0={error === ''}
        class:opacity-0={error === ''}
        class:max-h-20={error !== ''}
        class:opacity-100={error !== ''}
      >
        {error}
      </div>

      <Button type="submit" disabled={isSubmitting} class="w-full">
        {#if isSubmitting}
          <span class="flex items center justify-center gap-2">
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
      </Button>
    </form>

    <div class="mt-6 text-center">
      <p class="text-app-muted font-family-afacad text-sm">
        {showSignIn ? "Don't have an account?" : 'Already have an account?'}
        <button
          type="button"
          onclick={toggleSignMode}
          class="ml-1 text-app-primary hover:text-white font-medium underline transition-colors hover:cursor-pointer"
        >
          {showSignIn ? 'Sign up' : 'Sign in'}
        </button>
      </p>
    </div>
  </div>
</Modal>
