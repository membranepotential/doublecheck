<script lang="ts">
  interface PopularCheck {
    status: 'confirmed' | 'refuted';
    text: string;
    icon: string;
  }

  interface Props {
    check: PopularCheck;
  }

  let { check }: Props = $props();
</script>

<div
  class="bg-app-card flex flex-col gap-[10px] px-[16px] pt-[18px] pb-[24px] rounded-[4px]"
>
  <div class="flex gap-[2px] items-center">
    <div class="size-[17px] flex items-center justify-center">
      <img src={check.icon} alt="" class="size-[13px]" />
    </div>
    <div
      class="font-normal text-[#989898] text-[14px] leading-[20px] font-family-outfit"
    >
      {check.status === 'confirmed' ? 'Confirmed' : 'Refuted'}
    </div>
  </div>

  <div
    class="font-semibold text-offwhite text-[20px] tracking-[-0.6px] leading-[1.1] whitespace-pre-wrap font-family-platypi"
  >
    {check.text}
  </div>
</div>
