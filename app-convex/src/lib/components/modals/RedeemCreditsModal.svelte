<script lang="ts">
  import { useDoubleCheckClient } from '$lib/client.svelte';
  import { modals } from '$lib/modals.svelte';
  import Button from '../Button.svelte';
  import Input from './Input.svelte';
  import Modal from './Modal.svelte';

  let redemptionCode = $state('');
  let error = $state('');
  let isSubmitting = $state(false);
  let successMessage = $state('');

  const client = useDoubleCheckClient();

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
      const result = await client.redeem(redemptionCode.trim());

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
    <Input
      id="redemption-code"
      type="text"
      bind:value={redemptionCode}
      label="Redemption Code"
      placeholder="Enter your code"
      disabled={isSubmitting}
      tabindex={0}
      class="focus-first"
    />

    {#if error}
      <div class="text-red-400 text-sm font-family-afacad">{error}</div>
    {/if}

    {#if successMessage}
      <div class="text-green-400 text-sm font-family-afacad">
        {successMessage}
      </div>
    {/if}

    <div class="flex gap-3 pt-2">
      <Button
        type="button"
        secondary
        onclick={handleCancel}
        disabled={isSubmitting}
        class="w-1/2"
      >
        Cancel
      </Button>
      <Button type="submit" disabled={isSubmitting} class="w-1/2">
        {isSubmitting ? 'Redeeming...' : 'Redeem'}
      </Button>
    </div>
  </form>
</Modal>
