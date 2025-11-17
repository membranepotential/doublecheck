<script lang="ts">
  interface Props {
    onConfirm: () => void;
  }

  let { onConfirm }: Props = $props();

  let isOpen = $state(false);

  export function open() {
    isOpen = true;
  }

  export function close() {
    isOpen = false;
  }

  function handleConfirm() {
    close();
    onConfirm();
  }

  function handleCancel() {
    close();
  }

  // Close on escape key
  function handleKeydown(event: KeyboardEvent) {
    if (event.key === 'Escape') {
      handleCancel();
    }
  }
</script>

<!-- Modal backdrop -->
{#if isOpen}
  <!-- svelte-ignore a11y_no_static_element_interactions -->
  <!-- svelte-ignore a11y_click_events_have_key_events -->
  <div
    class="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50"
    onclick={handleCancel}
    onkeydown={handleKeydown}
    role="dialog"
    aria-modal="true"
    aria-labelledby="end-session-title"
    tabindex="-1"
  >
    <!-- Modal content -->
    <div
      class="bg-[#191919] border border-gray-600 rounded-lg p-6 max-w-md w-full mx-4"
      onclick={(e) => e.stopPropagation()}
    >
      <!-- Title -->
      <h2
        id="end-session-title"
        class="text-xl font-medium text-white mb-2"
        style="font-family: var(--font-family-platypi);"
      >
        End Session
      </h2>

      <!-- Message -->
      <p class="text-[#d2d2d2] mb-6 font-afacad leading-relaxed">
        Are you sure you want to end this fact-checking session? Any ongoing
        transcription will be stopped and you'll return to the homepage.
      </p>

      <!-- Buttons -->
      <div class="flex gap-3 justify-end">
        <button
          onclick={handleCancel}
          class="px-4 py-2 text-[#d2d2d2] hover:text-white border border-gray-600 hover:border-gray-500 rounded-lg transition-colors font-afacad"
        >
          Cancel
        </button>
        <button
          onclick={handleConfirm}
          class="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors font-afacad"
        >
          End Session
        </button>
      </div>
    </div>
  </div>
{/if}
