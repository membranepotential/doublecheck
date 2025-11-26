<script lang="ts">
  import { authClient } from '$lib/auth-client';
  import Modal from './Modal.svelte';

  let isOpen = $state(false);
  let currentPassword = $state('');
  let newPassword = $state('');
  let confirmPassword = $state('');
  let error = $state('');
  let isSubmitting = $state(false);
  let successMessage = $state('');

  export function open() {
    isOpen = true;
  }

  export function close() {
    resetForm();
    isOpen = false;
  }

  export function toggle() {
    isOpen = !isOpen;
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

{#if isOpen}
  <Modal title="Settings" onClose={close}>
    <form onsubmit={handleSubmit} class="space-y-4">
      <div>
        <label
          for="current-password"
          class="block text-sm font-family-afacad text-stone-300 mb-1"
        >
          Current Password
        </label>
        <input
          id="current-password"
          type="password"
          bind:value={currentPassword}
          class="w-full px-3 py-2 bg-stone-800 border border-stone-700 rounded text-white font-family-afacad focus:outline-none focus:ring-2 focus:ring-stone-600"
          disabled={isSubmitting}
        />
      </div>

      <div>
        <label
          for="new-password"
          class="block text-sm font-family-afacad text-stone-300 mb-1"
        >
          New Password
        </label>
        <input
          id="new-password"
          type="password"
          bind:value={newPassword}
          class="w-full px-3 py-2 bg-stone-800 border border-stone-700 rounded text-white font-family-afacad focus:outline-none focus:ring-2 focus:ring-stone-600"
          disabled={isSubmitting}
        />
      </div>

      <div>
        <label
          for="confirm-password"
          class="block text-sm font-family-afacad text-stone-300 mb-1"
        >
          Confirm New Password
        </label>
        <input
          id="confirm-password"
          type="password"
          bind:value={confirmPassword}
          class="w-full px-3 py-2 bg-stone-800 border border-stone-700 rounded text-white font-family-afacad focus:outline-none focus:ring-2 focus:ring-stone-600"
          disabled={isSubmitting}
        />
      </div>

      {#if error}
        <div class="text-red-400 text-sm font-family-afacad">{error}</div>
      {/if}

      {#if successMessage}
        <div class="text-green-400 text-sm font-family-afacad">{successMessage}</div>
      {/if}

      <div class="flex gap-3 pt-2">
        <button
          type="button"
          onclick={close}
          class="flex-1 px-4 py-2 bg-stone-800 hover:bg-stone-700 text-stone-300 font-family-afacad rounded transition-colors"
          disabled={isSubmitting}
        >
          Cancel
        </button>
        <button
          type="submit"
          class="flex-1 px-4 py-2 bg-white hover:bg-gray-100 text-black font-family-afacad font-medium rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          disabled={isSubmitting}
        >
          {isSubmitting ? 'Changing...' : 'Change Password'}
        </button>
      </div>
    </form>
  </Modal>
{/if}
