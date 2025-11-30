<script lang="ts">
  import type { Statement } from '$convex/statement';
  import { modals } from '$lib/modals.svelte';
  import StatusBadge from '../StatusBadge.svelte';

  interface Props {
    statement: Statement;
  }

  let { statement }: Props = $props();

  function openShareDialog() {
    modals.open('shareDialog', { statement });
  }

  // Helper function to extract domain from URL
  function getDomain(url: string) {
    try {
      return new URL(url).hostname;
    } catch {
      return url;
    }
  }
</script>

<!-- Inline Panel Mode -->
<div class="h-full flex flex-col bg-app-bg">
  <!-- Content -->
  <div class="flex-1 overflow-y-auto p-6 custom-scrollbar">
    <!-- Header -->
    <div class="flex items-center justify-between mb-6">
      <div
        class="font-family-outfit text-xs font-medium text-gray tracking-[2.4px] uppercase"
      >
        Statement Check
      </div>
      <button
        onclick={openShareDialog}
        class="bg-white flex items-center gap-2 py-1 px-4 rounded-full hover:opacity-80 transition-opacity"
      >
        <span class="font-family-outfit font-medium text-charcoal text-sm">
          Share
        </span>
      </button>
    </div>

    <!-- Statement Text -->
    <div class="mb-6">
      <div
        class="font-family-platypi font-semibold text-offwhite text-2xl lg:text-3xl tracking-[-0.5px] leading-[1.1] mb-4"
      >
        "{statement.claim}"
      </div>

      <StatusBadge status={statement.check?.factual ?? 'processing'} />
    </div>

    <!-- Summary Section -->
    {#if statement?.check?.conclusion}
      <div class="mb-6">
        <h3 class="font-family-platypi font-semibold text-white text-lg mb-3">
          Summary
        </h3>
        <div
          class="font-family-outfit font-normal text-offwhite text-base leading-relaxed"
        >
          {statement.check.conclusion}
        </div>
      </div>
    {/if}

    <!-- Sources Section -->
    {#if statement?.check?.sources && statement.check.sources.length > 0}
      <div>
        <h3 class="font-family-platypi font-semibold text-white text-lg mb-4">
          Sources
        </h3>
        <div class="space-y-4">
          {#each statement.check.sources as source, idx (idx)}
            <div class="bg-app-card border border-gray-700 rounded-lg p-4">
              <div class="flex items-start justify-between mb-2">
                <h4
                  class="font-family-platypi font-semibold text-offwhite text-base"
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
                class="font-family-outfit text-lightgray text-sm leading-relaxed"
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
