<script lang="ts">
  import { onMount } from 'svelte';

  interface Props {
    intervalMs?: number;
    barCount?: number;
  }

  let { intervalMs = 200, barCount = 5 }: Props = $props();

  // Completed levels that are displayed
  let levels = $state<number[]>([]);

  // Aggregator for next level (not displayed)
  let nextLevels: number[] = [];

  export function addLevel(level: number) {
    nextLevels.push(level);
  }

  function calculateNextLevel() {
    if (nextLevels.length > 0) {
      const avgLevel =
        nextLevels.reduce((sum, l) => sum + l, 0) / nextLevels.length;

      // Convert to a more useful range (0-1) with some scaling
      // Apply logarithmic scaling to better represent perceived loudness
      const scaledLevel = Math.min(1, avgLevel * 10);
      const logLevel = scaledLevel > 0 ? Math.log10(scaledLevel * 9 + 1) : 0;

      return logLevel;
    } else {
      return 0;
    }
  }

  function completeBin() {
    levels = [...levels, calculateNextLevel()];

    // Keep only the last barCount bins
    while (levels.length > barCount) {
      levels.shift();
    }

    nextLevels = [];
  }

  // Create display levels by left-padding with zeros if needed
  let displayLevels = $derived.by(() => {
    const padded = [...levels];
    while (padded.length < barCount) {
      padded.unshift(0);
    }
    return padded;
  });

  let intervalId: ReturnType<typeof setInterval> | null = null;

  onMount(() => {
    // Set up interval to complete bins periodically
    intervalId = setInterval(() => {
      completeBin();
    }, intervalMs);

    return () => {
      if (intervalId !== null) {
        clearInterval(intervalId);
      }
    };
  });
</script>

<div class="flex items-center h-full gap-1">
  <svg
    class="h-full text-neutral-400"
    fill="none"
    stroke="currentColor"
    viewBox="0 0 24 24"
  >
    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>
    <path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path>
  </svg>

  <div class="flex items-center gap-1 h-3/5">
    {#each displayLevels as level, i (i)}
      <div
        class="w-1 bg-neutral-200 rounded-sm transition-all duration-150 ease-out shrink-0"
        class:opacity-30={i < barCount / 4}
        class:opacity-50={i >= barCount / 4 && i < barCount / 2}
        class:opacity-70={i >= barCount / 2 && i < (barCount * 3) / 4}
        class:opacity-90={i >= (barCount * 3) / 4}
        style="height: {Math.max(level * 100, 5)}%;"
      ></div>
    {/each}
  </div>
</div>
