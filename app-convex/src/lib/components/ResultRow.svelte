<script lang="ts">
  import { slide } from 'svelte/transition';

  import type { Doc } from '$convex/_generated/dataModel.js';

  type ResultStatus = 'processing' | 'confirmed' | 'refuted' | 'conflicting';

  interface Props {
    statement: Doc<'statements'>;
    expanded?: boolean;
    compact?: boolean;
    onShareClick?: (statement: Doc<'statements'>) => void;
    onStatementClick?: (statement: Doc<'statements'>) => void;
  }

  let {
    statement,
    expanded = $bindable(false),
    compact = false,
    onShareClick,
    onStatementClick,
  }: Props = $props();

  type ExpandState = 'closed' | 'explanation' | 'sources';
  let expandState = $state<ExpandState>('closed');

  // Helper function to get status badge styling
  function getStatusBadge(status: string) {
    switch (status) {
      case 'confirmed':
        return {
          bgColor: 'bg-[#2bbf7f]',
          textColor: 'text-[#2bbf7f]',
          icon: 'https://www.figma.com/api/mcp/asset/50fd88da-7637-4a62-b1d6-741458acf468',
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
          icon: '⟳',
          label: 'Processing',
        };
    }
  }

  // Map database values to UI status with defensive checks
  const status = $derived<ResultStatus>(
    !statement?.check
      ? 'processing'
      : statement.check.factual === 'confirmed'
        ? 'confirmed'
        : statement.check.factual === 'refuted'
          ? 'refuted'
          : statement.check.factual === 'uncertain'
            ? 'conflicting'
            : 'processing',
  );

  const statusBadge = $derived(getStatusBadge(status));
  const sources = $derived(statement?.check?.sources?.length ?? 0);
  const explanation = $derived(statement?.check?.conclusion ?? '');
  const canExpand = $derived(
    status !== 'processing' && explanation && explanation.length > 0,
  );
  const hasSources = $derived(sources > 0);

  // Function to extract domain from URL
  function getDomain(url: string): string {
    try {
      return new URL(url).hostname.replace('www.', '');
    } catch {
      return url;
    }
  }

  // Function to get badge styling based on corroboration
  function getCorroborationBadge(corroboration: string) {
    switch (corroboration) {
      case 'confirms':
        return {
          class: 'bg-green-300/60 text-black border border-green-600/30',
          label: 'Confirms',
        };
      case 'refutes':
        return {
          class: 'bg-red-300 text-black',
          label: 'Refutes',
        };
      case 'uncertain':
        return {
          class: 'text-yellow-500/70',
          label: 'Unclear',
        };
      default:
        return {
          class: 'text-gray-400',
          label: 'Unknown',
        };
    }
  }
</script>

<!-- Statement Card -->
<div
  class="bg-[#21222a] flex flex-col gap-[10px] px-[16px] py-[12px] rounded-[4px] {onStatementClick
    ? 'cursor-pointer hover:bg-[#25262e] transition-colors'
    : ''}"
  onclick={() => onStatementClick?.(statement)}
>
  <div class="flex gap-[10px] items-start w-full">
    <div class="flex flex-col flex-1 min-w-0">
      <!-- Status Badge -->
      <div class="flex gap-[8px] h-[21px] items-center mb-2">
        <div class="flex gap-[2px] items-center">
          <div
            class="{statusBadge.bgColor} flex items-center justify-center pl-[4px] pr-[7px] py-[4px] rounded-[2px] size-[17px]"
          >
            <div class="size-[13px] mr-[-3px]">
              {#if statusBadge.icon && statusBadge.icon.startsWith('http')}
                <img
                  src={statusBadge.icon}
                  alt="Status icon"
                  class="block max-w-none size-full"
                />
              {:else if status === 'processing'}
                <div class="animate-spin text-white text-xs">
                  {statusBadge.icon}
                </div>
              {:else}
                <span class="text-white text-xs">{statusBadge.icon}</span>
              {/if}
            </div>
          </div>
          <div
            class="font-medium {statusBadge.textColor} text-[14px] leading-[20px]"
            style="font-family: 'Outfit', sans-serif;"
          >
            {statusBadge.label}
          </div>
        </div>
      </div>

      <!-- Statement Text -->
      <div
        class="font-semibold text-[#d2d2d2] text-[24px] tracking-[-0.72px] leading-[30px]"
        style="font-family: var(--font-family-platypi);"
      >
        "{statement?.claim ?? 'Loading...'}"
      </div>
    </div>
  </div>
</div>
