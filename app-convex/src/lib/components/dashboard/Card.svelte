<script lang="ts">
  import type { Snippet } from 'svelte';

  interface Props {
    title: string;
    disabled?: boolean;
    children: Snippet;
  }

  let { title, disabled = false, children }: Props = $props();
</script>

<div
  class="border border-[#191919] flex-1 h-[175px] rounded-[10px] {disabled
    ? ''
    : 'hover:bg-[#191919] transition-colors'}"
>
  <div
    class="flex flex-col gap-[10px] h-[175px] items-center justify-center px-[16px] py-[10px]"
  >
    <div class="flex gap-[10px] h-[40px] items-center justify-center w-full">
      <div class="flex flex-col items-center justify-center">
        <div
          class="flex gap-[17px] h-[40px] items-center justify-center w-full"
        >
          <div class="flex gap-[2px] h-[14px] items-center justify-center">
            <p
              class="font-family-afacad font-normal text-[#f8f8f8] text-[20px] leading-[14px] whitespace-nowrap"
            >
              {title}
            </p>
          </div>
        </div>
      </div>
    </div>
    <div class="flex gap-[10px] h-[70px] items-center justify-center w-full">
      {@render children()}
    </div>
  </div>
</div>
