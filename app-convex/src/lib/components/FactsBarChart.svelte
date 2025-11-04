<script lang="ts">
  import type { Doc } from '../../convex/_generated/dataModel.js';

  interface Props {
    statements: Doc<'statements'>[];
  }

  let { statements }: Props = $props();

  // Get individual completed fact checks
  const completedFacts = $derived(statements?.filter((s) => s.check) || []);

  const colors = {
    confirmed: '#16a34a', // green-600 - stronger green
    refuted: '#dc2626', // red-600 - stronger red
    uncertain: '#ca8a04', // yellow-600 - stronger yellow
  };

  // Individual bar items for each completed fact
  const barItems = $derived.by(() => {
    return completedFacts.map((statement) => {
      const factual = statement.check!.factual;
      const color = colors[factual] || '#6b7280';

      return {
        id: statement._id,
        topic: statement.topic || 'Unknown Topic',
        claim: statement.claim,
        result: factual,
        color,
      };
    });
  });
</script>

<div class="bg-card-bg border border-stone-800 rounded-lg p-6">
  <h3 class="text-lg font-geist font-semibold text-app-primary mb-6">
    Fact Check Results
  </h3>

  {#if barItems.length === 0}
    <div class="flex items-center justify-center h-32 text-gray-500">
      <p class="font-afacad">No facts completed yet</p>
    </div>
  {:else}
    <div class="space-y-3 max-h-96 overflow-y-auto">
      {#each barItems as item (item.id)}
        <div
          class="space-y-2 p-3 bg-stone-900/30 rounded-lg hover:bg-stone-900/50 transition-all duration-300"
        >
          <!-- Topic and Result -->
          <div class="flex items-center justify-between">
            <span class="font-afacad text-xs text-gray-400 truncate flex-1 mr-2"
              >{item.topic}</span
            >
            <div class="flex items-center gap-2 flex-shrink-0">
              <div
                class="w-3 h-3 rounded-full"
                style="background-color: {item.color}"
              ></div>
              <span
                class="font-afacad text-xs font-medium text-gray-200 capitalize"
              >
                {item.result === 'uncertain' ? 'inconclusive' : item.result}
              </span>
            </div>
          </div>

          <!-- Claim (truncated) -->
          <p
            class="font-afacad text-xs text-gray-300 leading-relaxed line-clamp-2"
          >
            {item.claim}
          </p>

          <!-- Full-width bar -->
          <div class="w-full h-2 bg-stone-700/50 rounded-full overflow-hidden">
            <div
              class="h-full w-full rounded-full transition-all duration-500"
              style="background: linear-gradient(90deg, {item.color} 0%, {item.color}cc 100%);"
            ></div>
          </div>
        </div>
      {/each}
    </div>

    <!-- Total -->
    <div class="mt-4 pt-4 border-t border-stone-700">
      <div class="flex items-center justify-between">
        <span class="font-afacad text-sm font-semibold text-gray-300"
          >Completed Checks</span
        >
        <span class="font-afacad text-sm font-semibold text-app-primary"
          >{barItems.length}</span
        >
      </div>
    </div>
  {/if}
</div>
