<script lang="ts">
  import { modals } from '$lib/modals.svelte';
  import Button from '../Button.svelte';
  import Modal from './Modal.svelte';

  function handleRedeemCredits() {
    modals.close();
    modals.open('redeemCredits');
  }

  function handleCancel() {
    modals.close();
  }
</script>

<Modal title="Insufficient Credits" onClose={handleCancel}>
  <div class="space-y-4">
    <div class="text-offwhite font-family-outline">
      <p class="mb-3">You are out of credits.</p>
    </div>

    <div class="flex gap-3 mt-4">
      <Button type="button" secondary onclick={handleCancel} class="w-1/2">
        Cancel
      </Button>
      <Button
        type="button"
        onclick={handleRedeemCredits}
        class="w-1/2 focus-first"
      >
        Redeem Credits
      </Button>
    </div>
  </div>
</Modal>
