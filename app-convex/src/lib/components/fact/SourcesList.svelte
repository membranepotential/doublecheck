<script lang="ts">
  import type { FactCheck } from '$convex/types';
  import SectionLabel from './SectionLabel.svelte';
  import SourceCard from './SourceCard.svelte';

  interface Props {
    sources: FactCheck['sources'] | undefined;
  }

  let { sources }: Props = $props();

  // Desktop shows max 5 sources, mobile shows all
  let displaySources = $derived(sources?.slice(0, 5) || []);
</script>

<div class="flex flex-col gap-[16px] my-0 lg:my-16 px-[10px] lg:px-0">
  <SectionLabel
    icon="/assets/sources-icon.svg"
    text="SOURCES"
    count={sources?.length}
  />

  <div
    class="grid grid-cols-1 lg:grid-cols-[repeat(auto-fit,minmax(250px,1fr))] gap-[10px]"
  >
    {#each displaySources as source, idx (idx)}
      <SourceCard {source} />
    {/each}
  </div>
</div>
