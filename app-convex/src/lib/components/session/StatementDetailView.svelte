<script lang="ts">
  import { fade, fly, scale } from 'svelte/transition';

  import type { Statement } from '$convex/statement';
  import ShareDialog from '$lib/components/modals/ShareDialog.svelte';

  interface Props {
    statement: Statement;
    onClose: () => void;
    inline?: boolean;
  }

  let { statement, onClose, inline = false }: Props = $props();

  // Share dialog reference
  let shareDialog: ShareDialog;

  // Animation state variables
  let isAnimating = $state(false);
  let textLines = $state<string[]>([]);
  let visibleLines = $state<boolean[]>([]);
  let lineOpacities = $state<number[]>([]);
  let summaryVisible = $state(false);
  let summaryOpacity = $state(0);
  let sourcesVisible = $state(false);
  let sourcesOpacity = $state(0);
  let textContainerHeight = $state('auto');
  let measuringElement = $state<HTMLDivElement>();

  function openShareDialog() {
    shareDialog.open();
  }

  // Helper function to get status badge styling
  function getStatusBadge(status: string) {
    switch (status) {
      case 'confirmed':
        return {
          bgColor: 'bg-[#2bbf7f]',
          textColor: 'text-[#2bbf7f]',
          icon: 'https://www.figma.com/api/mcp/asset/f61b0870-901d-47af-b355-f46b0cbf278d',
          label: 'Confirmed',
        };
      case 'refuted':
        return {
          bgColor: 'bg-[#ff6e6e]',
          textColor: 'text-[#ff6e6e]',
          icon: 'https://www.figma.com/api/mcp/asset/4e3be72c-47a1-458c-98c9-9ff79a143055',
          label: 'Refuted',
        };
      case 'uncertain':
        return {
          bgColor: 'bg-[#ffa500]',
          textColor: 'text-[#ffa500]',
          icon: '?',
          label: 'Uncertain',
        };
      default:
        return {
          bgColor: 'bg-gray-500',
          textColor: 'text-gray-500',
          icon: '?',
          label: 'Unknown',
        };
    }
  }

  // Helper function to get source corroboration styling
  function getSourceStyling(corroboration: string) {
    switch (corroboration) {
      case 'confirms':
        return {
          bgColor: 'bg-[#2bbf7f]',
          icon: 'https://www.figma.com/api/mcp/asset/f61b0870-901d-47af-b355-f46b0cbf278d',
        };
      case 'refutes':
        return {
          bgColor: 'bg-[#ff6e6e]',
          icon: 'https://www.figma.com/api/mcp/asset/4e3be72c-47a1-458c-98c9-9ff79a143055',
        };
      case 'uncertain':
        return {
          bgColor: 'bg-[#ffa500]',
          icon: '?',
        };
      default:
        return {
          bgColor: 'bg-gray-500',
          icon: '?',
        };
    }
  }

  // Helper function to extract domain from URL
  function getDomain(url: string) {
    try {
      return new URL(url).hostname;
    } catch {
      return url;
    }
  }

  let statusBadge = $derived(
    statement?.check ? getStatusBadge(statement.check.factual) : null,
  );

  // Full statement text for animation
  let fullText = $derived(statement?.claim || '');

  // Line-based animation effect
  $effect(() => {
    // Reset state when fullText changes
    if (fullText && fullText.length > 0 && measuringElement) {
      // Reset animation state
      summaryVisible = false;
      summaryOpacity = 0;
      sourcesVisible = false;
      sourcesOpacity = 0;
      isAnimating = false;

      // Calculate and fix the height before starting animation
      const measuredHeight = measuringElement.offsetHeight;
      textContainerHeight = `${measuredHeight}px`;

      // Split text into lines (simple word-based splitting for now)
      const words = fullText.split(' ');
      const maxWordsPerLine = Math.ceil(words.length / 3); // Approximate 3 lines
      const lines: string[] = [];

      for (let i = 0; i < words.length; i += maxWordsPerLine) {
        lines.push(words.slice(i, i + maxWordsPerLine).join(' '));
      }

      textLines = lines;
      visibleLines = new Array(lines.length).fill(false);
      lineOpacities = new Array(lines.length).fill(0);

      // Start line animation after panel slide-up completes
      setTimeout(() => {
        isAnimating = true;

        // Animate each line with stagger
        lines.forEach((_, index) => {
          setTimeout(() => {
            visibleLines[index] = true;
            setTimeout(() => {
              lineOpacities[index] = 1;
            }, 50);

            // Trigger subsequent animations after last line
            if (index === lines.length - 1) {
              setTimeout(() => {
                // Trigger summary
                summaryVisible = true;
                setTimeout(() => {
                  summaryOpacity = 1;

                  // Trigger sources
                  setTimeout(() => {
                    sourcesVisible = true;
                    setTimeout(() => {
                      sourcesOpacity = 1;
                      isAnimating = false;
                    }, 50);
                  }, 200);
                }, 50);
              }, 300); // Delay after last line
            }
          }, index * 150); // 150ms stagger between lines
        });
      }, 200);
    }
  });
</script>

{#if !inline}
  <!-- Fixed overlay background (Full-screen mode) -->
  <div class="fixed inset-0 bg-black/50 z-50">
    <button
      onclick={onClose}
      class="text-gray-800 bg-gray-200 absolute top-[12vh] left-[46vw] rounded-full hover:text-whiten border border-white transition-colors p-1"
      aria-label="Close statement detail"
      in:scale={{ duration: 200, delay: 300, start: 0.8 }}
      out:fade={{ duration: 150 }}
    >
      <svg
        width="40"
        height="40"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke-width="2"
          d="M6 18L18 6M6 6l12 12"
        />
      </svg>
    </button>
    <!-- Slide-up panel container -->
    <div
      class="fixed bottom-0 left-[2%] w-[96%] h-[84%] bg-app-bg rounded-t-lg overflow-hidden"
      transition:fly={{ y: '100%', duration: 300 }}
    >
      <!-- Scrollable content container -->
      <div class="flex flex-col h-full overflow-y-auto">
        <!-- Content -->
        <div class="flex flex-col gap-[16px] p-6 pb-8">
          <!-- Header with close button -->
          <div class="flex items-start justify-between mb-4">
            <div class="flex gap-[4px] h-[23px] items-center">
              <div class="flex gap-[2px] items-center">
                <div
                  class="font-normal text-[#8b8b8b] text-[12px] tracking-[2.4px] whitespace-nowrap leading-[14px]"
                  style="font-family: 'Outfit', sans-serif;"
                >
                  STATEMENT CHECK
                </div>
              </div>
            </div>

            <!-- Close button -->

            <button
              onclick={openShareDialog}
              class="bg-white flex gap-[2px] items-center bg-gray-1justify-center py-1 px-[16px] rounded-[20px] hover:opacity-80 transition-opacity"
            >
              <span
                class="font-medium text-[#1c1c1c] text-[16px] whitespace-nowrap leading-[14px]"
                style="font-family: 'Outfit', sans-serif;"
              >
                Share
              </span>
            </button>
          </div>
          <!-- Share Button -->

          <!-- Statement and status -->
          <div class="flex flex-col gap-[20px] mb-6">
            <!-- Hidden measuring element for height calculation -->
            <div
              class="font-semibold text-[#d2d2d2] text-[40px] mt-16 lg:text-[48px] tracking-[-1.2px] w-full leading-[1.1] whitespace-pre-wrap absolute opacity-0 pointer-events-none"
              style="font-family: var(--font-family-platypi); top: -9999px;"
              bind:this={measuringElement}
            >
              "{fullText}"
            </div>

            <!-- Actual text container with fixed height -->
            <div
              class="font-semibold text-[#d2d2d2] text-[36px] mt-16 lg:text-[48px] tracking-[-1.2px] w-full leading-[1.1]"
              style="font-family: var(--font-family-platypi); height: {textContainerHeight};"
            >
              {#if textLines.length > 0}
                {#each textLines as line, index}
                  {#if visibleLines[index]}
                    <div
                      class="transform transition-all ease-both duration-700"
                      style="opacity: {lineOpacities[
                        index
                      ]}; transform: translateY({lineOpacities[index] === 1
                        ? 0
                        : 20}px);"
                    >
                      {line}
                    </div>
                  {/if}
                {/each}
              {:else}
                "{fullText || 'Loading statement...'}"
              {/if}
            </div>
          </div>

          <!-- Summary section -->
          {#if statement?.check?.conclusion && summaryVisible}
            <div
              class="flex flex-col gap-[10px] mb-6 transform transition-all duration-500"
              style="opacity: {summaryOpacity}; transform: translateY({summaryOpacity ===
              1
                ? 0
                : 20}px);"
            >
              <!-- <div
              class="font-normal flex text-[#8b8b8b] text-[12px] tracking-[2.4px] whitespace-nowrap leading-[14px] mb-2"
              style="font-family: 'Outfit', sans-serif;"
            >
              <div class="size-[16px]">
                <img
                  src="https://www.figma.com/api/mcp/asset/e1f9bcd4-889d-4936-aa4f-14f5638d0634"
                  alt="Summary icon"
                  class="block max-w-none size-full mr-6"
                />
              </div>
              <span class="ml-2">SUMMARY</span>
            </div> -->
              {#if statusBadge}
                <div class="flex gap-[8px] items-center">
                  <div
                    class="{statusBadge.bgColor} flex items-center justify-center pl-[4px] pr-[7px] py-[4px] rounded-[2px] size-[25px]"
                  >
                    <div class=" size-[24px]">
                      <img
                        src={statusBadge.icon}
                        alt="Status icon"
                        class="block max-w-none size-full"
                      />
                    </div>
                  </div>
                  <div
                    class="font-medium {statusBadge.textColor} text-[18px] leading-[20px] whitespace-pre-wrap"
                    style="font-family: 'Outfit', sans-serif;"
                  >
                    {statusBadge.label}
                  </div>
                </div>
              {/if}
              <div
                class="font-light text-[#b8b8b8] text-[20px] lg:text-[18px] w-full leading-[1.8] whitespace-pre-wrap"
                style="font-family: 'Outfit', sans-serif;"
              >
                {statement.check.conclusion}
              </div>
            </div>
          {/if}

          <!-- Sources section -->
          {#if statement?.check?.sources && statement.check.sources.length > 0 && sourcesVisible}
            <div
              class="flex flex-col gap-[16px] mb-6 transform transition-all duration-500"
              style="opacity: {sourcesOpacity}; transform: translateY({sourcesOpacity ===
              1
                ? 0
                : 20}px);"
            >
              <div class="flex gap-[4px] h-[32px] items-center w-full">
                <div class="flex gap-[8px] items-center">
                  <div class="h-[12.5px] w-[9px]">
                    <img
                      src="https://www.figma.com/api/mcp/asset/03c007a6-7be7-45ec-8cce-f60fc5f13ca1"
                      alt="Sources vector"
                      class="block max-w-none size-full"
                    />
                  </div>
                  <div
                    class="font-normal text-[#8b8b8b] text-[12px] tracking-[2.4px] whitespace-nowrap leading-[14px]"
                    style="font-family: 'Outfit', sans-serif;"
                  >
                    SOURCES ({statement.check.sources.length})
                  </div>
                </div>
              </div>

              <div
                class="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-[10px]"
              >
                {#each statement.check.sources as source, index}
                  {@const sourceStyling = getSourceStyling(
                    source.corroboration,
                  )}
                  <div class="bg-[#191919] rounded-[4px] p-4">
                    <div
                      class="flex gap-[8px] h-[34px] items-center w-full mb-3"
                    >
                      <div
                        class="{sourceStyling.bgColor} flex items-center justify-center pl-[4px] pr-[7px] py-[4px] rounded-[2px] size-[17px]"
                      >
                        <div class="mr-[-3px] h-[11px] w-[26px]">
                          <img
                            src={sourceStyling.icon}
                            alt="Status icon"
                            class="block max-w-none object-contain size-full"
                          />
                        </div>
                      </div>
                      <div
                        class="font-semibold text-white text-[16px] whitespace-nowrap leading-[1.5] truncate"
                        style="font-family: 'Outfit', sans-serif;"
                      >
                        {getDomain(source.url)}
                      </div>
                      <div class="size-[14px] ml-auto">
                        <a
                          href={source.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          class="block hover:opacity-80 transition-opacity"
                          aria-label="Open source link"
                        >
                          <svg
                            width="14"
                            height="14"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              stroke-linecap="round"
                              stroke-linejoin="round"
                              stroke-width="2"
                              d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                            />
                          </svg>
                        </a>
                      </div>
                    </div>
                    <div
                      class="font-normal text-[#b8b8b8] text-[14px] w-full leading-[1.5] whitespace-pre-wrap"
                      style="font-family: 'Outfit', sans-serif;"
                    >
                      {source.summary}
                    </div>
                  </div>
                {/each}
              </div>
            </div>
          {/if}
        </div>
      </div>
    </div>
  </div>
{:else}
  <!-- Inline Panel Mode -->
  <div class="h-full flex flex-col bg-app-bg">
    <!-- Content -->
    <div class="flex-1 overflow-y-auto p-6">
      <!-- Header -->
      <div class="flex items-center justify-between mb-6">
        <div
          class="text-xs font-medium text-[#8b8b8b] tracking-[2.4px] uppercase"
          style="font-family: 'Outfit', sans-serif;"
        >
          Statement Check
        </div>
        <button
          onclick={openShareDialog}
          class="bg-white flex items-center gap-2 py-1 px-4 rounded-full hover:opacity-80 transition-opacity"
        >
          <span
            class="font-medium text-[#1c1c1c] text-sm"
            style="font-family: 'Outfit', sans-serif;"
          >
            Share
          </span>
        </button>
      </div>

      <!-- Statement Text -->
      <div class="mb-6">
        <div
          class="font-semibold text-[#d2d2d2] text-2xl lg:text-3xl tracking-[-0.5px] leading-[1.1] mb-4"
          style="font-family: var(--font-family-platypi);"
        >
          "{statement.claim}"
        </div>

        <!-- Status Badge -->
        {#if statusBadge}
          <div
            class="inline-flex items-center gap-2 px-3 py-1 rounded-full"
            style="background-color: {statusBadge.bgColor}20; border: 1px solid {statusBadge.bgColor};"
          >
            <div
              class="w-2 h-2 rounded-full"
              style="background-color: {statusBadge.bgColor};"
            ></div>
            <span
              class="font-medium text-sm"
              style="color: {statusBadge.textColor}; font-family: 'Outfit', sans-serif;"
            >
              {statusBadge.label}
            </span>
          </div>
        {/if}
      </div>

      <!-- Summary Section -->
      {#if statement?.check?.conclusion}
        <div class="mb-6">
          <h3
            class="font-semibold text-white text-lg mb-3"
            style="font-family: var(--font-family-platypi);"
          >
            Summary
          </h3>
          <div
            class="font-normal text-[#d2d2d2] text-base leading-relaxed"
            style="font-family: 'Outfit', sans-serif;"
          >
            {statement.check.conclusion}
          </div>
        </div>
      {/if}

      <!-- Sources Section -->
      {#if statement?.check?.sources && statement.check.sources.length > 0}
        <div>
          <h3
            class="font-semibold text-white text-lg mb-4"
            style="font-family: var(--font-family-platypi);"
          >
            Sources
          </h3>
          <div class="space-y-4">
            {#each statement.check.sources as source}
              <div class="bg-[#191919] border border-gray-700 rounded-lg p-4">
                <div class="flex items-start justify-between mb-2">
                  <h4
                    class="font-semibold text-[#d2d2d2] text-base"
                    style="font-family: var(--font-family-platypi);"
                  >
                    {source.title || getDomain(source.url)}
                  </h4>
                  <a
                    href={source.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    class="text-app-primary hover:text-app-primary/80 transition-colors"
                    aria-label="Open source link for {source.url}"
                  >
                    <svg
                      class="w-4 h-4"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        stroke-width="2"
                        d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                      ></path>
                    </svg>
                  </a>
                </div>
                <p
                  class="text-[#b8b8b8] text-sm leading-relaxed"
                  style="font-family: 'Outfit', sans-serif;"
                >
                  {source.summary}
                </p>
              </div>
            {/each}
          </div>
        </div>
      {/if}
    </div>
  </div>
{/if}

<!-- Share Dialog -->
<ShareDialog bind:this={shareDialog} {statement} />
