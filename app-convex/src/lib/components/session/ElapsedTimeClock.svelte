<script lang="ts">
  interface Props {
    elapsed: number;
    runningSince?: number | null;
  }

  let { elapsed, runningSince }: Props = $props();

  let dueTime: number = $state(Date.now());
  let elapsedFromRunningSince = $derived(
    runningSince ? Math.floor(dueTime - runningSince) : 0,
  );
  let elapsedTimeMS = $derived(elapsed + elapsedFromRunningSince);
  let minutes = $derived(Math.floor(elapsedTimeMS / 60000));
  let seconds = $derived(Math.floor((elapsedTimeMS % 60000) / 1000));
  let paddedSeconds = $derived(seconds.toString().padStart(2, '0'));

  $effect(() => {
    if (runningSince) {
      const interval = setInterval(() => {
        dueTime = Date.now();
      }, 1000);
      return () => clearInterval(interval);
    }
  });
</script>

<div class="flex items-center gap-1.5 text-app-secondary">
  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <circle cx="12" cy="12" r="10" />
    <polyline points="12,6 12,12 16,14" />
  </svg>
  <span class="font-family-afacad text-sm font-medium">
    {minutes}:{paddedSeconds}
  </span>
</div>
