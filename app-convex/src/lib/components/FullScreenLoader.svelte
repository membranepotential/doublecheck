<script lang="ts">
  interface Props {
    visible?: boolean;
    message?: string;
  }

  let { visible = false, message = 'Loading...' }: Props = $props();
</script>

{#if visible}
  <div class="fixed inset-0 z-9999 bg-app-bg flex items-center justify-center">
    <!-- Semi-transparent backdrop with blur -->
    <div class="absolute inset-0 bg-app-bg/95 backdrop-blur-sm"></div>

    <!-- Loader content -->
    <div
      class="relative z-10 flex flex-col items-center justify-center space-y-6"
    >
      <!-- Spinner -->
      <div class="relative">
        <div
          class="w-16 h-16 border-4 border-gray-600 rounded-full animate-pulse"
        ></div>
        <div
          class="absolute top-0 left-0 w-16 h-16 border-4 border-t-app-primary border-r-transparent border-b-transparent border-l-transparent rounded-full animate-spin"
        ></div>
      </div>

      <!-- Loading message -->
      <p class="text-[#d2d2d2] text-lg font-afacad animate-pulse">
        {message}
      </p>
    </div>
  </div>
{/if}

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
