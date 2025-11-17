<script lang="ts">
  import Modal from './Modal.svelte';

  import type { Statement } from '$convex/statement';

  interface Props {
    statement: Statement | null;
  }

  let { statement }: Props = $props();

  let isOpen = $state(false);

  export function open() {
    isOpen = true;
  }

  export function close() {
    isOpen = false;
  }

  // State for copy confirmation overlays
  let messageCopied = $state(false);
  let linkCopied = $state(false);

  // Generate dynamic message based on statement status
  let shareMessage = $derived(() => {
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
  let shareLink = $derived(() => {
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
        setTimeout(() => (messageCopied = false), 1000);
      } else {
        linkCopied = true;
        setTimeout(() => (linkCopied = false), 1000);
      }
    } catch (error) {
      console.error('Failed to copy to clipboard:', error);
    }
  }
</script>

{#if isOpen}
<Modal
  title="Share this check"
  contentClass="bg-[#191919] border border-[#313131] rounded-lg relative max-w-sm"
  padding="pt-[24px] pb-[32px] px-[8px]"
  titleClass="font-semibold text-[#d2d2d2] px-4 text-[28px] tracking-[-0.84px] leading-[1.1]"
  titleStyle="font-family: var(--font-family-platypi);"
  onClose={close}
>
  <div class="flex flex-col gap-[10px] items-start w-full px-4">
    <!-- Content -->
    <div class="flex gap-[20px] items-start w-full">
      <div
        class="flex flex-[1_0_0] flex-col gap-[10px] items-start justify-center min-h-0"
      >
        <div
          class="flex flex-col gap-[24px] items-start w-full overflow-hidden"
        >
          <!-- Message Section -->
          <div
            class="flex flex-col gap-[8px] items-start w-full overflow-hidden"
          >
            <div
              class="font-normal text-[#8b8b8b] text-[12px] tracking-[2.4px] whitespace-pre-wrap overflow-hidden text-ellipsis leading-[14px]"
              style="font-family: 'Outfit', sans-serif;"
            >
              MESSAGE
            </div>
            <div
              class="bg-[#353535] flex gap-[4px] items-start p-[10px] rounded-[8px] max-w-[360px] overflow-hidden relative"
            >
              <div
                class="flex flex-[1_0_0] gap-[2px] items-center min-h-0 overflow-hidden"
              >
                <div
                  class="font-normal text-[#b2b2b2] text-[14px] leading-[20px] w-full whitespace-pre-wrap flex-[1_0_0] min-h-0 overlow-hidden text-ellipsis"
                  style="font-family: 'Outfit', sans-serif;"
                >
                  {shareMessage()}
                </div>
              </div>
              <button
                onclick={() => copyToClipboard(shareMessage(), 'message')}
                class="size-[19px] hover:opacity-80 transition-opacity"
                aria-label="Copy message"
              >
                <img
                  src="https://www.figma.com/api/mcp/asset/8e001cfc-fd38-40d6-9e04-cf9f0a58cd50"
                  alt="Copy"
                  class="block max-w-none size-full"
                />
              </button>

              <!-- Copy Confirmation Overlay for Message -->
              {#if messageCopied}
                <div
                  class="absolute inset-0 bg-[#353535] rounded-[8px] flex items-center justify-center animate-fade-in"
                >
                  <div
                    class="font-medium text-[#2bbf7f] text-[14px]"
                    style="font-family: 'Outfit', sans-serif;"
                  >
                    Copied to clipboard
                  </div>
                </div>
              {/if}
            </div>
          </div>

          <!-- Link Section -->
          <div class="flex flex-col gap-[8px] items-start w-full">
            <div
              class="font-normal text-[#8b8b8b] text-[12px] tracking-[2.4px] whitespace-nowrap leading-[14px]"
              style="font-family: 'Outfit', sans-serif;"
            >
              LINK
            </div>
            <div
              class="bg-[#353535] flex gap-[4px] items-start p-[10px] rounded-[8px] max-w-[360px] overflow-hidden w-full relative"
            >
              <div
                class="flex flex-[1_0_0] gap-[2px] items-center min-h-0 w-full overflow-hidden"
              >
                <div
                  class="font-normal text-[#b2b2b2] text-[16px] leading-[20px] whitespace-pre-wrap flex-[1_0_0] min-h-0 overflow-hidden text-ellipsis"
                  style="font-family: 'Outfit', sans-serif;"
                >
                  {shareLink()}
                </div>
              </div>
              <button
                onclick={() => copyToClipboard(shareLink(), 'link')}
                class="size-[19px] hover:opacity-80 transition-opacity"
                aria-label="Copy link"
              >
                <img
                  src="https://www.figma.com/api/mcp/asset/8e001cfc-fd38-40d6-9e04-cf9f0a58cd50"
                  alt="Copy"
                  class="block max-w-none size-full"
                />
              </button>

              <!-- Copy Confirmation Overlay for Link -->
              {#if linkCopied}
                <div
                  class="absolute inset-0 bg-[#353535] rounded-[8px] flex items-center justify-center animate-fade-in"
                >
                  <div
                    class="font-medium text-[#2bbf7f] text-[14px]"
                    style="font-family: 'Outfit', sans-serif;"
                  >
                    Copied to clipboard
                  </div>
                </div>
              {/if}
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</Modal>
{/if}

<style>
  @keyframes fade-in {
    from {
      opacity: 0;
    }
    to {
      opacity: 1;
    }
  }

  .animate-fade-in {
    animation: fade-in 0.2s ease-in-out;
  }
</style>
