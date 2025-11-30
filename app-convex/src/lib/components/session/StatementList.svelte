<script lang="ts">
  import { flip } from 'svelte/animate';
  import { quintOut } from 'svelte/easing';
  import { fly } from 'svelte/transition';

  import type { Statement } from '$convex/types';
  import ResultRow from '$lib/components/session/ResultRow.svelte';
  import StatementDetailPanel from '$lib/components/session/StatementDetailPanel.svelte';
  import StatementDetailSheet from '$lib/components/session/StatementDetailSheet.svelte';

  interface Props {
    statements: Statement[];
  }

  let { statements }: Props = $props();

  // Statement detail view
  let selectedStatement = $state<Statement | null>(null);
  let statementSheet = $state<StatementDetailSheet>();

  function openStatementDetail(statement: Statement) {
    selectedStatement = statement;
    statementSheet?.open();
  }

  function closeStatementDetail() {
    selectedStatement = null;
  }
</script>

<!-- Split Layout: Statements (Left) + Details (Right) -->
<div class="flex w-full h-full md:border-t border-app-border">
  <!-- Left Panel: Statements List (40% width) -->
  <div class="w-full md:w-2/5 md:border-r border-app-border flex flex-col">
    <!-- Header: scrolls on mobile, fixed on desktop -->
    <div class="hidden md:block p-4 border-b border-app-border">
      <h2 class="text-lg font-medium text-white font-family-afacad">
        Found Statements ({statements.length})
      </h2>
    </div>

    <!-- Scrollable content -->
    <div class="flex-1 overflow-y-auto transition custom-scrollbar">
      <!-- Header visible only on mobile (scrolls with content) -->
      <div class="md:hidden p-4 border-b border-app-border">
        <h2 class="text-lg font-medium text-white font-family-afacad">
          Found Statements ({statements.length})
        </h2>
      </div>
      <div class="p-4 space-y-3">
        {#each statements as statement (statement._id)}
          <div
            class="transition-all duration-300 ease-out"
            animate:flip={{ duration: 500, easing: quintOut }}
            in:fly={{ y: -20, duration: 400, easing: quintOut }}
          >
            <button
              class="w-full text-left p-4 bg-app-card hover:bg-[#1f1f1f] border border-gray-700 hover:border-gray-600 rounded-lg transition-all cursor-pointer"
              class:!border-app-primary={selectedStatement?._id ===
                statement._id}
              class:!bg-[#1f1f1f]={selectedStatement?._id === statement._id}
              onclick={() => openStatementDetail(statement)}
            >
              <ResultRow {statement} />
            </button>
          </div>
        {/each}
      </div>
    </div>
  </div>

  <!-- Right Panel: Statement Details (60% width) -->
  <div class="hidden md:flex md:w-3/5 flex-col">
    {#if selectedStatement}
      <div class="p-4 border-b border-gray-600">
        <h2 class="text-lg font-medium text-white font-family-afacad">
          Statement Details
        </h2>
      </div>
      <div class="flex-1 overflow-y-auto">
        <StatementDetailPanel statement={selectedStatement} />
      </div>
    {:else}
      <!-- Empty State for Details Panel -->
      <div
        class="flex-1 flex flex-col items-center justify-center p-8 text-center"
      >
        <div
          class="w-16 h-16 bg-gray-800 rounded-full flex items-center justify-center mb-4"
        >
          <svg
            class="w-8 h-8 text-gray-500"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
            ></path>
          </svg>
        </div>
        <h3 class="text-lg font-medium text-white mb-2 font-family-afacad">
          Select a Statement
        </h3>
        <p class="text-offwhite font-family-afacad">
          Click on any statement from the list to see its details, summary, and
          sources.
        </p>
      </div>
    {/if}
  </div>
</div>

<!-- Mobile View: Statement Detail Overlay -->
<div class="md:hidden">
  <StatementDetailSheet
    bind:this={statementSheet}
    statement={selectedStatement}
    onClose={closeStatementDetail}
  />
</div>
