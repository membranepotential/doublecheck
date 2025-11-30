<script lang="ts">
  import { modals } from '$lib/modals.svelte';
  import { useConvexClient } from 'convex-svelte';
  import { api } from '$convex/_generated/api.js';
  import Modal from './Modal.svelte';

  let redemptionCode = $state('');
  let error = $state('');
  let isSubmitting = $state(false);
  let successMessage = $state('');

  const client = useConvexClient();

  // Reset form when modal opens
  $effect(() => {
    if (modals.current === 'redeemCredits') {
      redemptionCode = '';
      error = '';
      successMessage = '';
      isSubmitting = false;
    }
  });

  function handleCancel() {
    modals.close();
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
          modals.close({
            success: true,
            credits: result.credits as number | undefined,
          });
        }, 2000);
      } else {
        error = 'Invalid redemption code';
      }
    } catch (err) {
      if (err instanceof Error) {
        error = err?.message || 'Failed to redeem code';
      }
      console.error('Redeem code error:', err);
    } finally {
      isSubmitting = false;
    }
  }
</script>

<Modal title="Redeem Credits" onClose={handleCancel}>
  <form onsubmit={handleSubmit} class="space-y-4">
    <div>
      <label
        for="redemption-code"
        class="block text-sm font-family-afacad text-stone-300 mb-1"
      >
        Redemption Code
      </label>
      <input
        id="redemption-code"
        type="text"
        bind:value={redemptionCode}
        placeholder="Enter your code"
        class="w-full px-3 py-2 bg-stone-800 border border-stone-700 rounded text-white font-family-afacad placeholder-stone-500 focus:outline-none focus:ring-2 focus:ring-stone-600"
        disabled={isSubmitting}
      />
    </div>

    {#if error}
      <div class="text-red-400 text-sm font-family-afacad">{error}</div>
    {/if}

    {#if successMessage}
      <div class="text-green-400 text-sm font-family-afacad">
        {successMessage}
      </div>
    {/if}

    <div class="flex gap-3 pt-2">
      <button
        type="button"
        onclick={handleCancel}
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
        {isSubmitting ? 'Redeeming...' : 'Redeem'}
      </button>
    </div>
  </form>
</Modal>
