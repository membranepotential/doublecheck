<script lang="ts">
  import type { StatementView } from '$convex/types';
  import SectionLabel from './SectionLabel.svelte';
  import StatusBadge from '$lib/components/StatusBadge.svelte';

  interface Props {
    statement?: StatementView;
  }

  let { statement }: Props = $props();
</script>

<div class="flex flex-col gap-[10px] w-full">
  <SectionLabel text="STATEMENT " />

  <div
    class="font-semibold text-offwhite text-[28px] lg:text-[60px] tracking-[-0.72px] lg:tracking-[-1.5px] leading-[120%] lg:leading-[1.1] whitespace-pre-wrap font-family-platypi"
  >
    "{statement?.claim || 'Loading statement...'}"
  </div>

  {#if statement?.state !== 'ignore'}
    <StatusBadge status={statement?.check?.factual || 'pending'} />
  {/if}
</div>
