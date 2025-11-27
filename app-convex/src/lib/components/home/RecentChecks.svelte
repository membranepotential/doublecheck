<script lang="ts">
  import { useDoubleCheckClient } from '$lib/client.svelte';
  import StatementCard from './StatementCard.svelte';

  const client = useDoubleCheckClient();

  interface Props {
    numStatements?: number;
    timePerCard?: number;
    gap?: number | string;
  }

  let { numStatements = 20, timePerCard = 20, gap = '24px' }: Props = $props();

  const recentStatementsResponse = client.recentStatements(numStatements);
  let statements = $derived(recentStatementsResponse?.data ?? []);

  // Calculate animation duration so each card spends 5s in viewport
  const cardWidthDvw = 40;
  const speedDvwPerSec = (100 + cardWidthDvw) / timePerCard;
  const animationDuration = $derived(
    statements.length > 0
      ? `${(statements.length * cardWidthDvw) / speedDvwPerSec}s`
      : '10s',
  );
</script>

<div class="flex flex-col items-start justify-center">
  <!-- Title Section -->
  <div
    class="w-full flex flex-col gap-2 items-start justify-center text-center px-8 text-offwhite font-family-outfit"
  >
    <p
      class="w-full font-medium justify-center text-[36px] md:text-[60px] text-center"
    >
      Recent checks
    </p>
    <p class="w-full font-light justify-center text-[20px] tracking-[-0.12px]">
      Explore recent fact-checks from the community
    </p>
  </div>

  <!-- Horizontal Scrolling Carousel -->
  <div
    class="w-full min-h-[300px] py-12 flex overflow-hidden carousel-viewport"
    style="--gap: {gap}; --animation-duration: {animationDuration};"
  >
    <div class="flex items-center carousel-track">
      {#each statements as statement (statement._id)}
        <StatementCard {statement} />
      {/each}
    </div>

    <!-- Duplicate for seamless scrolling -->
    <div class="flex items-center carousel-track" aria-hidden="true">
      {#each statements as statement (statement._id)}
        <StatementCard {statement} />
      {/each}
    </div>
  </div>
</div>

<style>
  .carousel-viewport {
    gap: var(--gap);

    .carousel-track {
      animation: scroll-marquee var(--animation-duration) linear infinite;
      will-change: transform;
      gap: var(--gap);
    }

    &:hover .carousel-track {
      animation-play-state: paused;
    }
  }

  @keyframes scroll-marquee {
    0% {
      transform: translateX(0);
    }
    100% {
      transform: translateX(calc(-100% - var(--gap)));
    }
  }
</style>
