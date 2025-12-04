<script lang="ts">
  import type { Doc } from '$convex/_generated/dataModel.js';

  interface Props {
    statements: Doc<'statements'>[];
  }

  let { statements }: Props = $props();

  const total = $derived(statements.length);
  const completedChecks = $derived(statements.filter((s) => s.check).length);
  const processingChecks = $derived(total - completedChecks);

  // Detailed breakdown of completed fact checks
  const confirmedCount = $derived(
    statements.filter((s) => s.check?.factual === 'confirmed').length,
  );
  const refutedCount = $derived(
    statements.filter((s) => s.check?.factual === 'refuted').length,
  );
  const inconclusiveCount = $derived(
    statements.filter((s) => s.check?.factual === 'uncertain').length,
  );
</script>

<div class="bg-card-bg border border-stone-800 rounded-lg p-8 mb-6">
  <div class="text-center">
    <!-- Very Large Counter -->
    <div
      class="text-9xl font-family-geist font-black text-app-primary mb-4 leading-none"
      style="font-size: 12rem;"
    >
      {total}
    </div>
    <div class="text-xl font-family-afacad text-gray-300 mb-6">
      {total === 1 ? 'Fact' : 'Facts'} Being Checked
    </div>

    {#if total > 0}
      <div class="grid grid-cols-4 gap-4 justify-items-center">
        <!-- Confirmed -->
        {#if confirmedCount > 0}
          <div class="text-center">
            <div class="flex items-center justify-center gap-2 mb-1">
              <div class="w-3 h-3 rounded-full bg-green-600"></div>
              <div
                class="text-2xl font-family-geist font-semibold text-green-400"
              >
                {confirmedCount}
              </div>
            </div>
            <div class="font-family-afacad text-gray-400 text-sm">
              Confirmed
            </div>
          </div>
        {/if}

        <!-- Refuted -->
        {#if refutedCount > 0}
          <div class="text-center">
            <div class="flex items-center justify-center gap-2 mb-1">
              <div class="w-3 h-3 rounded-full bg-red-600"></div>
              <div
                class="text-2xl font-family-geist font-semibold text-red-400"
              >
                {refutedCount}
              </div>
            </div>
            <div class="font-family-afacad text-gray-400 text-sm">Refuted</div>
          </div>
        {/if}

        <!-- Inconclusive -->
        {#if inconclusiveCount > 0}
          <div class="text-center">
            <div class="flex items-center justify-center gap-2 mb-1">
              <div class="w-3 h-3 rounded-full bg-yellow-600"></div>
              <div
                class="text-2xl font-family-geist font-semibold text-yellow-400"
              >
                {inconclusiveCount}
              </div>
            </div>
            <div class="font-family-afacad text-gray-400 text-sm">
              Inconclusive
            </div>
          </div>
        {/if}

        <!-- Processing -->
        {#if processingChecks > 0}
          <div class="text-center">
            <div class="flex items-center justify-center gap-2 mb-1">
              <div class="w-3 h-3 rounded-full bg-gray-400 animate-pulse"></div>
              <div
                class="text-2xl font-family-geist font-semibold text-gray-400"
              >
                {processingChecks}
              </div>
            </div>
            <div class="font-family-afacad text-gray-400 text-sm">
              Processing
            </div>
          </div>
        {/if}
      </div>
    {/if}
  </div>
</div>
