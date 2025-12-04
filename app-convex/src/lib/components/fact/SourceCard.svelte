<script lang="ts">
  import type { FactCheck } from '$convex/types';
  import { getSourceStyling, getDomain } from '$lib/utils/sourceHelpers';

  type Source = FactCheck['sources'][number];

  interface Props {
    source: Source;
  }

  let { source }: Props = $props();
  let styling = $derived(getSourceStyling(source.corroboration));
</script>

<div
  class="bg-app-card px-[16px] py-[10px] lg:px-6 lg:py-6 rounded-[4px] lg:rounded-[10px]"
>
  <div class="flex gap-[8px] items-center mb-2">
    <div
      class="{styling.bgColor} flex items-center justify-center size-[17px] lg:size-[28px] rounded-[2px]"
    >
      <img
        src={styling.icon}
        alt=""
        class="size-[13px] lg:h-[20px] lg:w-[22px] object-contain"
      />
    </div>

    <div
      class="font-semibold lg:font-medium text-white text-[18px] lg:text-[24px] leading-[1.5] font-family-outfit"
    >
      {getDomain(source.url)}
    </div>
  </div>

  <div
    class="font-normal text-lightgray text-[16px] leading-[1.5] whitespace-pre-wrap font-family-outfit"
  >
    {source.summary}
  </div>
</div>
