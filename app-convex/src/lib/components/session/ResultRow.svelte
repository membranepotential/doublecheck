<script lang="ts">
  import type { Doc } from '$convex/_generated/dataModel.js';

  interface Props {
    statement: Doc<'statements'>;
  }

  let { statement }: Props = $props();

  // Helper function to get status badge styling
  function getStatusBadge(status: string) {
    switch (status) {
      case 'confirmed':
        return {
          bgColor: 'bg-[#2bbf7f]',
          textColor: 'text-[#2bbf7f]',
          icon: '/assets/check-white.svg',
          label: 'Confirmed',
        };
      case 'refuted':
        return {
          bgColor: 'bg-[#ff6e6e]',
          textColor: 'text-[#ff6e6e]',
          icon: '/assets/cross-red.svg',
          label: 'Refuted',
        };
      case 'uncertain':
        return {
          bgColor: 'bg-[#ffa500]',
          textColor: 'text-[#ffa500]',
          icon: '/assets/question-mark.svg',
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
  const status = $derived(statement.check?.factual ?? 'processing');
  const statusBadge = $derived(getStatusBadge(status));
</script>

<!-- Statement Card -->
<div class="flex flex-col gap-[10px] px-[16px] py-[12px] rounded-[4px]">
  <div class="flex gap-[10px] items-start w-full">
    <div class="flex flex-col flex-1 min-w-0">
      <!-- Status Badge -->
      <div class="flex gap-[8px] h-[21px] items-center mb-2">
        <div class="flex gap-[2px] items-center">
          <div
            class="{statusBadge.bgColor} flex items-center justify-center pl-[4px] pr-[7px] py-[4px] rounded-[2px] size-[17px]"
          >
            <div class="size-[13px] mr-[-3px]">
              {#if status === 'processing'}
                <div class="animate-spin text-white text-xs">
                  {statusBadge.icon}
                </div>
              {:else}
                <img
                  src={statusBadge.icon}
                  alt="Status icon"
                  class="block max-w-none size-full"
                />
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
