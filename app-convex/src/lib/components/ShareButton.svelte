<script lang="ts">
  import ShareIcon from '$lib/assets/share.svg?raw';

  interface Props {
    statementId: string;
  }

  let { statementId }: Props = $props();

  let showCopiedAlert = $state(false);
  let showErrorAlert = $state(false);

  const hasShareSupport = $derived(
    typeof navigator !== 'undefined' && typeof navigator.share === 'function',
  );
  const hasClipboardSupport = $derived(
    typeof navigator !== 'undefined' &&
      typeof navigator.clipboard?.writeText === 'function',
  );

  const shareUrl = $derived.by(() => {
    if (typeof window !== 'undefined') {
      return `${window.location.origin}/fact/${statementId}`;
    }
    return `/fact/${statementId}`;
  });

  async function handleShare() {
    try {
      await navigator.share({
        title: 'Check out this fact',
        url: shareUrl,
      });
    } catch (error) {
      if ((error as Error).name !== 'AbortError') {
        console.error('Error sharing:', error);
        showErrorAlert = true;
        setTimeout(() => {
          showErrorAlert = false;
        }, 3000);
      }
    }
  }

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(shareUrl);
      showCopiedAlert = true;
      setTimeout(() => {
        showCopiedAlert = false;
      }, 2000);
    } catch (error) {
      console.error('Error copying to clipboard:', error);
      showErrorAlert = true;
      setTimeout(() => {
        showErrorAlert = false;
      }, 3000);
    }
  }
</script>

{#if hasShareSupport || hasClipboardSupport}
  <div class="relative">
    {#if hasShareSupport}
      <button
        class="flex items-center gap-1.5 text-gray-500 hover:text-gray-400 transition-colors cursor-pointer"
        onclick={handleShare}
        type="button"
      >
        {@html ShareIcon}
        <span class="text-md font-afacad font-regular">Share</span>
      </button>
    {:else if hasClipboardSupport}
      <button
        class="flex items-center gap-1.5 text-gray-500 hover:text-gray-400 transition-colors cursor-pointer"
        onclick={handleCopy}
        type="button"
      >
        {@html ShareIcon}
        <span class="text-md font-afacad font-regular">Copy link</span>
      </button>
    {/if}

    {#if showCopiedAlert}
      <div
        class="absolute left-0 top-full mt-2 px-3 py-1.5 bg-green-500 text-white text-sm font-afacad rounded-md shadow-lg z-10"
        role="status"
      >
        Link copied!
      </div>
    {/if}

    {#if showErrorAlert}
      <div
        class="absolute left-0 top-full mt-2 px-3 py-1.5 bg-red-500 text-white text-sm font-afacad rounded-md shadow-lg z-10"
        role="alert"
      >
        Failed to share
      </div>
    {/if}
  </div>
{:else}
  <div class="flex items-center gap-1.5 text-gray-500">
    {@html ShareIcon}
    <span class="text-md font-afacad font-regular">
      <a
        href="/fact/{statementId}"
        class="hover:text-gray-400 transition-colors">Share</a
      >
    </span>
  </div>
{/if}
