<script lang="ts">
  interface Props {
    conclusion: string | undefined;
  }

  let { conclusion }: Props = $props();
</script>

<div class="flex flex-col gap-[10px]">
  <!-- Label with icon -->
  <div class="flex items-center gap-[2px] lg:gap-2">
    <!-- Mobile: small icon -->
    <div class="lg:hidden size-[16px]">
      <img src="/assets/summary-icon.svg" alt="Summary" class="size-full" />
    </div>
    <!-- Desktop: large icon -->
    <div class="hidden lg:block size-[16px]">
      <img
        src="/assets/summary-icon-large.svg"
        alt="Summary"
        class="size-full mr-6"
      />
    </div>
    <span
      class="font-normal text-gray text-[16px] lg:text-[12px] lg:ml-2 tracking-[2.4px] leading-[14px] lg:leading-normal font-family-outfit"
    >
      SUMMARY
    </span>
  </div>

  <!-- Content card -->
  <div class="bg-app-card px-[16px] py-[10px] lg:p-6 lg:pt-6 rounded-[4px]">
    <div
      class="font-normal lg:font-light text-lightgray text-[16px] lg:text-[18px] leading-[1.5] lg:leading-[1.8] whitespace-pre-wrap font-family-outfit"
    >
      {conclusion}
    </div>
  </div>
</div>
