<script lang="ts">
  import Modal from './Modal.svelte';
  import { modals } from '$lib/modals.svelte';
</script>

<Modal
  title="End Session"
  contentClass="bg-[#191919] border border-[#313131] rounded-lg relative max-w-sm"
  padding="pt-[24px] pb-[24px] px-[24px]"
  titleClass="font-semibold text-[#d2d2d2] px-4 text-[28px] tracking-[-0.84px] leading-[1.1]"
  titleStyle="font-family: var(--font-family-platypi);"
  onClose={() => modals.close({ confirmed: false })}
>
  <!-- Message -->
  <p class="text-[#d2d2d2] mb-6 font-afacad leading-relaxed">
    Are you sure you want to end this fact-checking session? Any ongoing
    transcription will be stopped and you'll return to the homepage.
  </p>

  <!-- Buttons -->
  <div class="flex gap-3 justify-end">
    <button
      onclick={() => modals.close({ confirmed: false })}
      class="px-4 py-2 text-[#d2d2d2] hover:text-white border border-gray-600 hover:border-gray-500 rounded-lg transition-colors font-afacad"
    >
      Cancel
    </button>
    <button
      onclick={() => modals.close({ confirmed: true })}
      class="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors font-afacad"
    >
      End Session
    </button>
  </div>
</Modal>
