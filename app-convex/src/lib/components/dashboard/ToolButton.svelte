<script lang="ts">
  interface Props {
    label: string;
    icon: string;
    onclick: () => void;
    side?: 'left' | 'right';
  }

  let { label, icon, onclick, side = 'left' }: Props = $props();
</script>

<button
  class="flex items-center gap-[10px] px-[16px] py-[10px] rounded-2xl font-family-afacad font-normal text-offwhite hover:text-white text-[20px] lg:text-[22px] whitespace-nowrap hover:bg-app-card transition duration-200 cursor-pointer"
  {onclick}
>
  {#if side === 'right'}
    <span> {label} </span>
  {/if}
  <div class="w-[22px] h-[22px]" aria-label={label}>
    <!-- eslint-disable-next-line svelte/no-at-html-tags -->
    {@html icon}
  </div>
  {#if side === 'left'}
    <span> {label} </span>
  {/if}
</button>
