<script lang="ts">
  import { modals } from '$lib/modals.svelte';
  import Button from '../Button.svelte';
  import Modal from './Modal.svelte';

  interface Props {
    message?: string;
  }

  const { message }: Props = $props();

  function handleClose() {
    modals.close();
  }
</script>

<Modal title="Error" onClose={handleClose}>
  <div class="space-y-4">
    <div class="text-offwhite font-family-outline">
      <p class="mb-3">{message ?? 'Unfortunately an error has occured'}</p>
    </div>

    <Button type="button" onclick={handleClose} class="mt-4 w-full focus-first">
      Ok
    </Button>
  </div>
</Modal>
