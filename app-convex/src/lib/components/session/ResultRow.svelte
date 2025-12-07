<script lang="ts">
  import type { StatementView } from '$convex/types';

  import StatusBadge from '../StatusBadge.svelte';

  interface Props {
    statement: StatementView;
  }

  let { statement }: Props = $props();
</script>

<!-- Statement Card -->
<div class="flex flex-col gap-[10px] px-[16px] py-[12px] rounded-[4px]">
  <div class="flex gap-[10px] items-start w-full">
    <div class="flex flex-col flex-1 min-w-0">
      <!-- Status Badge -->
      <div class="flex gap-[8px] h-[21px] items-center mb-2">
        {#if statement.state !== 'ignore'}
          <StatusBadge status={statement.check?.factual ?? 'pending'} />
        {/if}
      </div>
      <!-- Statement Text -->
      <div
        class="font-semibold text-offwhite text-[24px] tracking-[-0.72px] leading-[30px] font-family-platypi"
      >
        "{statement.claim}"
      </div>
    </div>
  </div>
</div>
