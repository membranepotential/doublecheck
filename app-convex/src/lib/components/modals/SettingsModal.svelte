<script lang="ts">
  import { authClient } from '$lib/auth-client';
  import Button from '$lib/components/Button.svelte';
  import { modals } from '$lib/modals.svelte';
  import Input from './Input.svelte';
  import Modal from './Modal.svelte';

  let currentPassword = $state('');
  let newPassword = $state('');
  let confirmPassword = $state('');
  let error = $state('');
  let isSubmitting = $state(false);
  let successMessage = $state('');

  function close() {
    resetForm();
    modals.close();
  }

  function resetForm() {
    currentPassword = '';
    newPassword = '';
    confirmPassword = '';
    error = '';
    successMessage = '';
    isSubmitting = false;
  }

  async function handleSubmit(e: Event) {
    e.preventDefault();
    error = '';
    successMessage = '';

    if (!currentPassword || !newPassword || !confirmPassword) {
      error = 'All fields are required';
      return;
    }

    if (newPassword !== confirmPassword) {
      error = 'New passwords do not match';
      return;
    }

    if (newPassword.length < 8) {
      error = 'Password must be at least 8 characters';
      return;
    }

    isSubmitting = true;

    try {
      const result = await authClient.changePassword({
        currentPassword,
        newPassword,
      });

      if (result.error) {
        error = result.error.message || 'Failed to change password';
      } else {
        successMessage = 'Password changed successfully';
        setTimeout(() => {
          close();
        }, 2000);
      }
    } catch (err) {
      error = 'An unexpected error occurred';
      console.error('Password change error:', err);
    } finally {
      isSubmitting = false;
    }
  }
</script>

<Modal title="Settings" onClose={close}>
  <div>
    <form onsubmit={handleSubmit} class="flex flex-col gap-4" autocomplete="on">
      <Input
        bind:value={currentPassword}
        id="current-password"
        name="current-password"
        type="password"
        label="Current Password"
        placeholder="Enter your current password"
        autocomplete="current-password"
        required
        disabled={isSubmitting}
        class="focus-first"
      />

      <Input
        bind:value={newPassword}
        id="new-password"
        name="new-password"
        type="password"
        label="New Password"
        placeholder="Enter your new password"
        autocomplete="new-password"
        required
        disabled={isSubmitting}
      />

      <Input
        bind:value={confirmPassword}
        id="confirm-password"
        name="confirm-password"
        type="password"
        label="Confirm New Password"
        placeholder="Confirm your new password"
        autocomplete="new-password"
        required
        disabled={isSubmitting}
      />

      <div
        class="w-full text-red-400 text-sm font-family-afacad overflow-hidden transition-all duration-300 ease-in-out"
        class:max-h-0={error === '' && successMessage === ''}
        class:opacity-0={error === '' && successMessage === ''}
        class:max-h-20={error !== '' || successMessage !== ''}
        class:opacity-100={error !== '' || successMessage !== ''}
      >
        {#if error !== ''}
          <span class="text-red-400">{error}</span>
        {:else if successMessage !== ''}
          <span class="text-green-400">{successMessage}</span>
        {/if}
      </div>

      <div class="flex gap-4">
        <Button
          type="button"
          onclick={close}
          disabled={isSubmitting}
          secondary
          class="flex-1"
        >
          Cancel
        </Button>
        <Button type="submit" disabled={isSubmitting} class="flex-1">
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
              Changing...
            </span>
          {:else}
            Change Password
          {/if}
        </Button>
      </div>
    </form>
  </div>
</Modal>
