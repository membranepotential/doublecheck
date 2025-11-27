<script lang="ts">
  interface Props {
    balance: number;
  }

  let { balance }: Props = $props();
</script>

<div class="flex items-center gap-2">
  <span class="font-family-outfit font-normal text-offwhite text-[14px]"
    >Credits:</span
  >
  <span class="font-family-outfit font-semibold text-offwhite text-[20px]">
    {Math.floor(balance)}
  </span>
</div>
