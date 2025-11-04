<script lang="ts">
  import { useConvexClient } from 'convex-svelte';
  import { api } from '$convex/_generated/api.js';
  import Modal from './Modal.svelte';

  let modal: Modal;

  let redemptionCode = $state('');
  let error = $state('');
  let isSubmitting = $state(false);
  let successMessage = $state('');

  const client = useConvexClient();

  export function open() {
    modal.open();
  }

  export function close() {
    resetForm();
    modal.close();
  }

  export function toggle() {
    modal.toggle();
  }

  function resetForm() {
    redemptionCode = '';
    error = '';
    successMessage = '';
    isSubmitting = false;
  }

  async function handleSubmit(e: Event) {
    e.preventDefault();
    error = '';
    successMessage = '';

    if (!redemptionCode.trim()) {
      error = 'Please enter a redemption code';
      return;
    }

    isSubmitting = true;

    try {
      const result = await client.mutation(api.credit.redeem, {
        code: redemptionCode.trim(),
      });

      if (result?.success) {
        successMessage = `Successfully redeemed ${result.credits} credits!`;
        setTimeout(() => {
          close();
        }, 2000);
      } else {
        error = 'Invalid redemption code';
      }
    } catch (err: any) {
      error = err.message || 'Failed to redeem code';
      console.error('Redeem code error:', err);
    } finally {
      isSubmitting = false;
    }
  }
</script>

<Modal bind:this={modal} title="Redeem Credits">
  <form onsubmit={handleSubmit} class="space-y-4">
    <div>
      <label
        for="redemption-code"
        class="block text-sm font-afacad text-stone-300 mb-1"
      >
        Redemption Code
      </label>
      <input
        id="redemption-code"
        type="text"
        bind:value={redemptionCode}
        placeholder="Enter your code"
        class="w-full px-3 py-2 bg-stone-800 border border-stone-700 rounded text-white font-afacad placeholder-stone-500 focus:outline-none focus:ring-2 focus:ring-stone-600"
        disabled={isSubmitting}
      />
    </div>

    {#if error}
      <div class="text-red-400 text-sm font-afacad">{error}</div>
    {/if}

    {#if successMessage}
      <div class="text-green-400 text-sm font-afacad">{successMessage}</div>
    {/if}

    <div class="flex gap-3 pt-2">
      <button
        type="button"
        onclick={close}
        class="flex-1 px-4 py-2 bg-stone-800 hover:bg-stone-700 text-stone-300 font-afacad rounded transition-colors"
        disabled={isSubmitting}
      >
        Cancel
      </button>
      <button
        type="submit"
        class="flex-1 px-4 py-2 bg-white hover:bg-gray-100 text-black font-afacad font-medium rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        disabled={isSubmitting}
      >
        {isSubmitting ? 'Redeeming...' : 'Redeem'}
      </button>
    </div>
  </form>
</Modal>
