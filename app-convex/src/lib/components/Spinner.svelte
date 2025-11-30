<script lang="ts">
  interface Props {
    size?: number;
    stroke?: number;
  }

  let { size = 64, stroke = 4 }: Props = $props();
</script>

<div class="relative">
  <div
    class="border-app-border rounded-full animate-pulse"
    style="width: {size}px; height: {size}px; border-width: {stroke}px;"
  ></div>
  <div
    class="absolute top-0 left-0 border-t-offwhite border-r-transparent border-b-transparent border-l-transparent rounded-full animate-spin"
    style="width: {size}px; height: {size}px; border-width: {stroke}px;"
  ></div>
</div>

<style>
  @keyframes spin {
    to {
      transform: rotate(360deg);
    }
  }

  .animate-spin {
    animation: spin 1s linear infinite;
  }
</style>
