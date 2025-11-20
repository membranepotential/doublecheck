<script lang="ts">
  import type { Doc } from '$convex/_generated/dataModel.js';

  import StatusBadge from './StatusBadge.svelte';

  interface Props {
    statement: Doc<'statements'>;
  }

  let { statement }: Props = $props();
</script>

<!-- Statement Card -->
<div class="flex flex-col gap-[10px] px-[16px] py-[12px] rounded-[4px]">
  <div class="flex gap-[10px] items-start w-full">
    <div class="flex flex-col flex-1 min-w-0">
      <!-- Status Badge -->
      <div class="flex gap-[8px] h-[21px] items-center mb-2">
        <StatusBadge status={statement.check?.factual ?? 'processing'} />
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
