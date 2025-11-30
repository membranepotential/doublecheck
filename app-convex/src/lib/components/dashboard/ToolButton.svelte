<script lang="ts">
  interface Props {
    label: string;
    icon: string;
    onclick: () => void;
    side?: 'left' | 'right' | 'top';
  }

  let { label, icon, onclick, side = 'left' }: Props = $props();
</script>

<button
  class="flex items-center justify-around gap-[4px] lg:gap-[10px] px-[16px] py-[10px] rounded-2xl
        font-family-afacad font-normal text-offwhite hover:brightness-120
        text-[18px] lg:text-[22px] whitespace-nowrap hover:bg-app-card transition duration-200 cursor-pointer"
  style="flex-direction: {side === 'top'
    ? 'column'
    : side === 'right'
      ? 'row-reverse'
      : 'row'}"
  {onclick}
>
  <div class="w-[22px] h-[22px]" aria-label={label}>
    <!-- eslint-disable-next-line svelte/no-at-html-tags -->
    {@html icon}
  </div>
  <span> {label} </span>
</button>
