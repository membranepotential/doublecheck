<script lang="ts">
  import type { Statement } from '$convex/statement';
  import { useDoubleCheckClient } from '$lib/client.svelte';
  import StatementCard from './StatementCard.svelte';

  const client = useDoubleCheckClient();

  interface CardData {
    statement: Statement;
    id: string;
  }

  let cardQueue = $state<CardData[]>([]);

  const recentStatementsResponse = client.recentStatements(20);
  let allStatements = $derived(recentStatementsResponse?.data ?? []);

  function groupCardsIntoPairs(cards: CardData[]) {
    const pairs: { pair: CardData[]; offset: number }[] = [];
    for (let i = 0; i < cards.length; i += 3) {
      pairs.push({
        pair: [cards[i], cards[i + 1], cards[i + 2]].filter(Boolean),
        offset: Math.floor((Math.random() * 2 - 1) * 32),
      });
    }
    return pairs;
  }

  let cardPairs = $derived(groupCardsIntoPairs(cardQueue));

  function addCardsToQueue() {
    const currentCardIds = new Set(cardQueue.map((c) => c.statement._id));
    const targetQueueSize = 20;

    for (const statement of allStatements) {
      if (cardQueue.length >= targetQueueSize) break;
      if (!currentCardIds.has(statement._id)) {
        cardQueue.push({
          statement,
          id: statement._id,
        });
      }
    }
  }

  function initializeCards() {
    if (cardQueue.length === 0) {
      addCardsToQueue();
    }
  }

  $effect(() => {
    if (allStatements.length > 0 && cardQueue.length < 5) {
      addCardsToQueue();
    }
  });

  $effect(() => {
    initializeCards();
  });
</script>

<div class="flex gap-2.5 items-start justify-center w-full px-5 py-0">
  <div
    class="flex flex-col gap-2.5 items-start justify-center max-w-[1200px] w-full h-full"
  >
    <!-- Title Section -->
    <div
      class="flex flex-col gap-2.5 md:h-[236px] h-[180px] items-start justify-center w-full text-center"
    >
      <div
        class="flex flex-col font-medium md:h-[72px] h-[60px] justify-center text-[36px] md:text-[60px] text-neutral-50 w-full font-family-outfit"
      >
        <p class="leading-[0.95] mb-0">Recent checks</p>
      </div>
      <div
        class="flex flex-col font-light justify-center text-[#d2d2d2] text-[18px] md:text-[24px] tracking-[-0.12px] w-full font-family-outfit"
      >
        <p class="leading-normal mb-0">
          Explore recent fact-checks from the community
        </p>
      </div>
    </div>

    <!-- Horizontal Scrolling Carousel -->
    <div
      class="w-full h-[300px] grow overflow-hidden rounded-sm carousel-viewport"
    >
      <div class="flex h-full gap-6 carousel-track">
        {#each cardPairs as { pair, offset }, pairIndex (pairIndex)}
          <div
            class="flex flex-col justify-center items-stretch shrink-0 overflow-hidden h-full w-[300px] container"
          >
            <div
              class="flex flex-col gap-6"
              style="transform: translateY({offset}px)"
            >
              {#each pair as card (card.id)}
                <StatementCard statement={card.statement} />
              {/each}
            </div>
          </div>
        {/each}

        <!-- Duplicate pairs for seamless loop -->
        {#each cardPairs as { pair, offset }, pairIndex (pairIndex)}
          <div
            class="flex flex-col justify-center items-stretch shrink-0 overflow-hidden h-full w-[300px] container"
          >
            <div
              class="flex flex-col gap-6"
              style="transform: translateY({offset}px)"
            >
              {#each pair as card (card.id)}
                <StatementCard statement={card.statement} />
              {/each}
            </div>
          </div>
        {/each}
      </div>
    </div>
  </div>
</div>

<style>
  .carousel-track {
    animation: scroll-marquee 60s linear infinite;
    will-change: transform;
  }

  @keyframes scroll-marquee {
    0% {
      transform: translateX(0);
    }
    100% {
      transform: translateX(calc(-50% - 12.5px));
    }
  }

  @media (max-width: 768px) {
    .carousel-viewport {
      height: 330px;
    }

    .container {
      width: 250px;
    }

    .carousel-track {
      gap: 20px;
      animation: scroll-marquee 80s linear infinite;
    }
  }
</style>
