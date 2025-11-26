<script lang="ts">
  import { modals, type InsufficientCreditsData } from '$lib/modals.svelte';
  import Modal from './Modal.svelte';

  // Get data passed when modal was opened (fully typed)
  let modalData = $derived(modals.data as InsufficientCreditsData | undefined);

  let availableCredits = $derived(modalData?.availableCredits ?? 0);
  let requiredCredits = $derived(modalData?.requiredCredits);

  function handleRedeemCredits() {
    modals.close({ action: 'redeem' });
  }

  function handleCancel() {
    modals.close();
  }
</script>

<Modal title="Insufficient Credits" onClose={handleCancel}>
  <div class="space-y-4">
    <div class="text-stone-300 font-family-afacad">
      {#if requiredCredits !== undefined}
        <p class="mb-3">
          You don't have enough credits to process this recording. The audio
          file is approximately <strong class="text-white"
            >{Math.floor(requiredCredits)} minute{Math.floor(
              requiredCredits,
            ) !== 1
              ? 's'
              : ''}</strong
          > long.
        </p>
      {:else}
        <p class="mb-3">
          You don't have enough credits to start a live session.
        </p>
      {/if}

      <div
        class="bg-stone-800/50 border border-stone-700 rounded p-4 space-y-2"
      >
        <div class="flex justify-between">
          <span>Available credits:</span>
          <span class="text-red-400 font-medium"
            >{Math.floor(availableCredits)} minutes</span
          >
        </div>

        {#if requiredCredits !== undefined}
          <div class="flex justify-between">
            <span>Required credits:</span>
            <span class="text-white font-medium"
              >{Math.floor(requiredCredits)} minute{Math.floor(
                requiredCredits,
              ) !== 1
                ? 's'
                : ''}</span
            >
          </div>
          <div class="border-t border-stone-700 pt-2 mt-2 flex justify-between">
            <span>Credits needed:</span>
            <span class="text-yellow-400 font-medium"
              >{Math.ceil(requiredCredits - availableCredits)} minute{Math.ceil(
                requiredCredits - availableCredits,
              ) !== 1
                ? 's'
                : ''}</span
            >
          </div>
        {/if}
      </div>
    </div>

    <div class="flex gap-3 pt-2">
      <button
        type="button"
        onclick={handleCancel}
        class="flex-1 px-4 py-2 bg-stone-800 hover:bg-stone-700 text-stone-300 font-family-afacad rounded transition-colors"
      >
        Cancel
      </button>
      <button
        type="button"
        onclick={handleRedeemCredits}
        class="flex-1 px-4 py-2 bg-white hover:bg-gray-100 text-black font-family-afacad font-medium rounded transition-colors"
      >
        Redeem Credits
      </button>
    </div>
  </div>
</Modal>
