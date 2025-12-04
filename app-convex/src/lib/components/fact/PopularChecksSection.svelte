<script lang="ts">
  import PopularCheckCard from './PopularCheckCard.svelte';

  interface PopularCheck {
    status: 'confirmed' | 'refuted';
    text: string;
    icon: string;
  }

  interface Props {
    checks: PopularCheck[];
  }

  let { checks }: Props = $props();
</script>

<div class="my-[40px] px-[10px] lg:px-0">
  <div class="flex flex-col lg:flex-row lg:gap-[16px] lg:items-start">
    <!-- Title -->
    <div class="lg:min-w-[482px]">
      <h2
        class="font-semibold text-offwhite text-[24px] lg:text-[50px] text-center lg:text-left tracking-[-0.72px] lg:tracking-[-1.5px] leading-[1.1] mb-[16px] lg:mb-0 whitespace-pre-wrap font-family-platypi"
      >
        Other popular checks
      </h2>
    </div>

    <!-- Grid -->
    <div class="flex-1 flex flex-col lg:flex-row gap-[10px] lg:gap-2">
      <!-- Column 1 -->
      <div class="flex-1 flex flex-col gap-[10px]">
        {#each checks.slice(0, 3) as check, idx (idx)}
          <PopularCheckCard {check} />
        {/each}
      </div>

      <!-- Column 2 (desktop only) -->
      <div class="hidden lg:flex lg:flex-1 lg:flex-col lg:gap-[10px]">
        {#each checks.slice(3, 6) as check, idx (idx)}
          <PopularCheckCard {check} />
        {/each}
      </div>
    </div>
  </div>
</div>
