<script lang="ts">
  import Modal from './Modal.svelte';
  import { modals } from '$lib/modals.svelte';

  import type { StatementView } from '$convex/types';

  export interface Props {
    statement: StatementView;
  }

  let { statement }: Props = $props();

  // State for copy confirmation
  let messageCopied = $state(false);
  let linkCopied = $state(false);

  // Generate dynamic message based on statement status
  let shareMessage = $derived.by(() => {
    if (!statement?.check?.factual || !statement?.claim) return '';

    const status =
      statement.check.factual === 'confirmed'
        ? 'Confirmed'
        : statement.check.factual === 'refuted'
          ? 'Refuted'
          : 'Checked';

    // Always use standalone statement URL for sharing
    const baseUrl = typeof window !== 'undefined' ? window.location.origin : '';
    const link = `${baseUrl}/fact/${statement._id}`;

    return `"${statement.claim}" ${status} using DoubleCheck ${link}`;
  });

  // Generate share link
  let shareLink = $derived.by(() => {
    if (!statement?._id) return '';
    const baseUrl = typeof window !== 'undefined' ? window.location.origin : '';

    // Always use standalone statement URL for sharing
    return `${baseUrl}/fact/${statement._id}`;
  });

  // Copy to clipboard function
  async function copyToClipboard(text: string, type: 'message' | 'link') {
    try {
      await navigator.clipboard.writeText(text);

      if (type === 'message') {
        messageCopied = true;
        setTimeout(() => (messageCopied = false), 2000);
      } else {
        linkCopied = true;
        setTimeout(() => (linkCopied = false), 2000);
      }
    } catch (error) {
      console.error('Failed to copy to clipboard:', error);
    }
  }

  function handleClose() {
    modals.close();
  }
</script>

<Modal title="Share this check" onClose={handleClose}>
  <div class="space-y-4">
    <!-- Message Section -->
    <div>
      <label
        for="share-message"
        class="block text-sm text-app-primary font-family-afacad mb-1"
      >
        Message
      </label>
      <div class="relative">
        <textarea
          id="share-message"
          readonly
          value={shareMessage}
          onclick={() => copyToClipboard(shareMessage, 'message')}
          class="w-full bg-offwhite border border-darkgray text-black text-sm px-3 py-2 font-family-afacad rounded cursor-pointer resize-none"
          rows="3"
        ></textarea>
        <button
          onclick={() => copyToClipboard(shareMessage, 'message')}
          class="absolute top-2 right-2 size-5 hover:opacity-80 transition-opacity"
          aria-label="Copy message"
        >
          <img
            src="/assets/copy-icon.svg"
            alt="Copy"
            class="block max-w-none size-full"
          />
        </button>
      </div>
      {#if messageCopied}
        <div class="text-green-400 text-sm font-family-afacad mt-1">
          Copied to clipboard!
        </div>
      {/if}
    </div>

    <!-- Link Section -->
    <div>
      <label
        for="share-link"
        class="block text-sm text-app-primary font-family-afacad mb-1"
      >
        Link
      </label>
      <div class="relative">
        <textarea
          id="share-link"
          readonly
          value={shareLink}
          onclick={() => copyToClipboard(shareLink, 'link')}
          class="w-full bg-offwhite border border-darkgray text-black text-sm px-3 py-2 font-family-afacad rounded cursor-pointer resize-none"
          rows="2"
        ></textarea>
        <button
          onclick={() => copyToClipboard(shareLink, 'link')}
          class="absolute top-2 right-2 size-5 hover:opacity-80 transition-opacity"
          aria-label="Copy link"
        >
          <img
            src="/assets/copy-icon.svg"
            alt="Copy"
            class="block max-w-none size-full"
          />
        </button>
      </div>
      {#if linkCopied}
        <div class="text-green-400 text-sm font-family-afacad mt-1">
          Copied to clipboard!
        </div>
      {/if}
    </div>
  </div>
</Modal>
