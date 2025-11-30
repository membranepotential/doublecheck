<script lang="ts">
  import { loader } from '$lib/loader.svelte';

  import Spinner from '$lib/components/Spinner.svelte';

  let visible = $derived(loader.visible);
  let message = $derived(loader.message);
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
      <Spinner />

      <!-- Loading message -->
      <p class="text-offwhite text-lg font-family-afacad animate-pulse">
        {message}
      </p>
    </div>
  </div>
{/if}
