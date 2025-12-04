<script lang="ts">
  interface Props {
    icon?: string;
    text: string;
    count?: number;
  }

  let { icon, text, count }: Props = $props();
</script>

<div class="flex gap-[8px] items-center">
  {#if icon}
    <img src={icon} alt="" class="h-[12.5px] w-[9px]" />
  {/if}
  <div
    class="font-normal text-gray text-[12px] tracking-[2.4px] font-family-outfit"
  >
    {text.toUpperCase()}{count !== undefined ? ` (${count})` : ''}
  </div>
</div>
