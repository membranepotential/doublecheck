<script lang="ts">
  import type { StatementView } from '$convex/types';
  import { modals } from '$lib/modals.svelte';
  import StatusBadge from '../StatusBadge.svelte';
  import BottomSheet from './BottomSheet.svelte';
  import TextFadeIn from './TextFadeIn.svelte';

  interface Props {
    statement: StatementView | null;
    onClose: () => void;
  }

  let { statement, onClose }: Props = $props();

  let opened = $state(false);
  let summaryVisible = $state(false);
  let summaryOpacity = $state(0);
  let sourcesVisible = $state(false);
  let sourcesOpacity = $state(0);

  function openShareDialog() {
    if (!statement) return;
    modals.open('shareDialog', { statement });
  }

  // Helper function to get source corroboration styling
  function getSourceStyling(corroboration: string) {
    switch (corroboration) {
      case 'confirms':
        return {
          bgColor: 'bg-confirmed',
          icon: '/assets/check-white.svg',
        };
      case 'refutes':
        return {
          bgColor: 'bg-refuted',
          icon: '/assets/cross-red.svg',
        };
      case 'uncertain':
        return {
          bgColor: 'bg-uncertain',
          icon: '/assets/question-mark.svg',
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

  let fullText = $derived(statement?.claim || '');

  // Effect to trigger summary and sources animation after text finishes
  $effect(() => {
    if (opened && fullText) {
      // Reset states
      summaryVisible = false;
      summaryOpacity = 0;
      sourcesVisible = false;
      sourcesOpacity = 0;

      // Trigger summary after text animation completes
      // Text has 3 lines with 150ms stagger + 200ms initial delay = ~650ms
      setTimeout(() => {
        summaryVisible = true;
        setTimeout(() => {
          summaryOpacity = 1;

          // Trigger sources after summary
          setTimeout(() => {
            sourcesVisible = true;
            setTimeout(() => {
              sourcesOpacity = 1;
            }, 50);
          }, 200);
        }, 50);
      }, 850);
    }
  });

  export function open() {
    opened = true;
  }

  export function close() {
    opened = false;
    // Reset animation states immediately
    summaryVisible = false;
    summaryOpacity = 0;
    sourcesVisible = false;
    sourcesOpacity = 0;
    onClose();
  }
</script>

<BottomSheet {opened} onClose={close}>
  <div class="px-4">
    <div class="flex flex-col gap-[16px] p-6 pb-8">
      <!-- Header with share button -->
      <div class="flex items-start justify-between mb-4">
        <div class="flex gap-[4px] h-[23px] items-center">
          <div class="flex gap-[2px] items-center">
            <div
              class="font-family-outfit font-normal text-gray text-[12px] tracking-[2.4px] whitespace-nowrap leading-[14px]"
            >
              STATEMENT CHECK
            </div>
          </div>
        </div>

        <!-- Share button -->
        <button
          onclick={openShareDialog}
          class="bg-white flex gap-[2px] items-center bg-gray-1justify-center py-1 px-[16px] rounded-[20px] hover:opacity-80 transition-opacity"
        >
          <span
            class="font-family-outfit font-medium text-charcoal text-[16px] whitespace-nowrap leading-[14px]"
          >
            Share
          </span>
        </button>
      </div>

      <!-- Statement text with fade-in animation -->
      <div class="flex flex-col gap-[20px] mb-6">
        <div class="mt-16">
          <TextFadeIn text={fullText} />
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
          {#if statement.state !== 'ignore'}
            <StatusBadge status={statement.check?.factual ?? 'pending'} />
          {/if}

          <div
            class="font-family-outfit font-light text-lightgray text-[20px] lg:text-[18px] w-full leading-[1.8] whitespace-pre-wrap"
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
                  src="/assets/sources-icon.svg"
                  alt="Sources vector"
                  class="block max-w-none size-full"
                />
              </div>
              <div
                class="font-family-outfit font-normal text-gray text-[12px] tracking-[2.4px] whitespace-nowrap leading-[14px]"
              >
                SOURCES ({statement.check.sources.length})
              </div>
            </div>
          </div>

          <div
            class="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-[10px]"
          >
            {#each statement.check.sources as source (source.url)}
              {@const sourceStyling = getSourceStyling(source.corroboration)}
              <div class="bg-app-card rounded-[4px] p-4">
                <div class="flex gap-[8px] h-[34px] items-center w-full mb-3">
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
                    class="font-family-outfit font-semibold text-white text-[16px] whitespace-nowrap leading-[1.5] truncate"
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
                  class="font-family-outfit font-normal text-lightgray text-[14px] w-full leading-[1.5] whitespace-pre-wrap"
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
</BottomSheet>
