<script lang="ts">
  interface Topic {
    name: string;
    description: string;
  }

  // Core topic data
  const coreTopics: Topic[] = [
    {
      name: 'Legal',
      description:
        'Introducing LegalEase, your trusted partner in navigating the complexities of law! Our innovative service simplifies legal processes, helping you tackle challenges effortlessly. Experience peace of mind with expert guidance at your fingertips.',
    },
    {
      name: 'History',
      description:
        'Explore historical facts and events with our comprehensive fact-checking service. From ancient civilizations to modern events, we verify historical claims with scholarly sources and expert analysis.',
    },
    {
      name: 'Politics',
      description:
        'Navigate political claims and statements with verified information from credible sources. Our fact-checking ensures you stay informed with accurate political discourse and policy analysis.',
    },
    {
      name: 'Health',
      description:
        'Get accurate health information backed by scientific research and medical expertise. We verify health claims, debunk medical misinformation, and provide evidence-based wellness guidance.',
    },
    {
      name: 'Science',
      description:
        'Discover scientific truths through rigorous fact-checking of research claims, breakthrough announcements, and technological developments. We collaborate with experts to ensure accuracy.',
    },
    {
      name: 'Technology',
      description:
        'Stay ahead with verified technology news and innovations. Our experts fact-check tech claims, product announcements, and emerging trends to keep you accurately informed.',
    },
  ];

  // Create extended array for infinite loop (duplicate topics on both sides)
  const topics = [...coreTopics, ...coreTopics, ...coreTopics];

  // State management
  let activeIndex = $state(coreTopics.length); // Start in the middle set
  let containerRef: HTMLDivElement;
  let scrollContainer: HTMLDivElement;
  let isScrolling = $state(false);
  let itemWidths = $state<number[]>([]);

  // Derived values
  const activeTopic = $derived(coreTopics[activeIndex % coreTopics.length]);

  // Calculate cumulative positions for accurate scrolling
  function calculatePositions() {
    if (!scrollContainer) return [];

    const items = scrollContainer.children;
    const positions = [0];
    let cumulative = 0;

    for (let i = 0; i < items.length; i++) {
      const item = items[i] as HTMLElement;
      const width = item.offsetWidth;
      // Responsive gap: 40px on mobile, 80px on desktop
      const gap = window.innerWidth >= 1024 ? 80 : 40;
      cumulative += width + (i < items.length - 1 ? gap : 0);
      positions.push(cumulative);
    }

    return positions;
  }

  // Calculate scroll position to align active item with description text
  function scrollToIndex(index: number) {
    if (isScrolling || !scrollContainer || !containerRef) return;

    isScrolling = true;
    const targetIndex = index;
    activeIndex = targetIndex;

    const positions = calculatePositions();
    const containerWidth = containerRef.offsetWidth;
    const targetPosition = positions[targetIndex] || 0;

    // Get the target button element to calculate its width
    const targetButton = scrollContainer.children[targetIndex] as HTMLElement;
    const buttonWidth = targetButton ? targetButton.offsetWidth : 0;

    // Align the left edge of the active item with the left edge of the description text
    // Account for container padding (20px on mobile, 100px on desktop)
    const containerPadding = window.innerWidth >= 1024 ? 100 : 20;
    const scrollPosition = targetPosition - containerPadding;

    scrollContainer.style.transform = `translateX(-${scrollPosition}px)`;

    // Reset position for infinite loop when near boundaries
    setTimeout(() => {
      const coreLength = coreTopics.length;
      if (targetIndex < coreLength * 0.5) {
        // Near start, jump to middle copy
        activeIndex = targetIndex + coreLength;
        const newPosition = positions[activeIndex] || 0;
        const newScrollPosition = newPosition - containerPadding;
        scrollContainer.style.transition = 'none';
        scrollContainer.style.transform = `translateX(-${newScrollPosition}px)`;
        setTimeout(() => {
          scrollContainer.style.transition =
            'transform 0.6s cubic-bezier(0.4, 0.0, 0.2, 1)';
        }, 50);
      } else if (targetIndex >= coreLength * 2.5) {
        // Near end, jump to middle copy
        activeIndex = targetIndex - coreLength;
        const newPosition = positions[activeIndex] || 0;
        const newScrollPosition = newPosition - containerPadding;
        scrollContainer.style.transition = 'none';
        scrollContainer.style.transform = `translateX(-${newScrollPosition}px)`;
        setTimeout(() => {
          scrollContainer.style.transition =
            'transform 0.6s cubic-bezier(0.4, 0.0, 0.2, 1)';
        }, 50);
      }

      isScrolling = false;
    }, 650);
  }

  // Handle topic click
  function handleTopicClick(index: number) {
    scrollToIndex(index);
  }

  // Handle keyboard navigation
  function handleKeyDown(event: KeyboardEvent) {
    if (isScrolling) return;

    const coreLength = coreTopics.length;
    const currentCoreIndex = activeIndex % coreLength;

    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      const prevIndex =
        currentCoreIndex === 0 ? activeIndex + coreLength - 1 : activeIndex - 1;
      scrollToIndex(prevIndex);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      const nextIndex =
        currentCoreIndex === coreLength - 1
          ? activeIndex - coreLength + 1
          : activeIndex + 1;
      scrollToIndex(nextIndex);
    }
  }

  // Initialize scroll position on mount
  import { onMount } from 'svelte';
  onMount(() => {
    setTimeout(() => {
      if (scrollContainer && containerRef) {
        const positions = calculatePositions();
        const initialPosition = positions[activeIndex] || 0;
        // Use same alignment logic as scrollToIndex
        const containerPadding = window.innerWidth >= 1024 ? 100 : 20;
        const initialScrollPosition = initialPosition - containerPadding;
        scrollContainer.style.transform = `translateX(-${initialScrollPosition}px)`;
      }
    }, 100);
  });
</script>

<!-- Topics Slider Section -->
<section
  class="relative flex flex-col border-t overflow-hidden border-gray-600 border-b gap-[60px] items-start justify-center px-[20px] lg:px-[100px] py-24 w-full"
  tabindex="0">

  <!-- Dark Grid Lines Background - Barely Visible -->
  <div
    class="absolute inset-0 z-0 opacity-30"
    style="background-image: linear-gradient(to right, #262626 1px, transparent 1px), linear-gradient(to bottom, #262626 1px, transparent 1px); background-size: 20px 20px;"
  />

  <!-- Content with higher z-index -->
  <div class="relative z-10 w-full">
    <!-- Scrollable Keywords Container -->
    <div class="w-full overflow-visible" bind:this={containerRef}>
      <div
        bind:this={scrollContainer}
        class="flex gap-[40px] lg:gap-[80px] items-start transition-transform duration-600 ease-out whitespace-nowrap"
        style="transition: transform 0.6s cubic-bezier(0.4, 0.0, 0.2, 1);"
      >
        {#each topics as topic, index}
          <button
            class="flex flex-col justify-center shrink-0 cursor-pointer transition-all duration-300 hover:scale-105 focus:outline-none rounded-lg px-2"
            class:opacity-100={Math.abs(index - activeIndex) < 0.1}
            class:opacity-20={Math.abs(index - activeIndex) >= 0.1}
            onclick={() => handleTopicClick(index)}
            aria-label={`Select ${topic.name} topic`}
          >
            <div
              class="font-semibold text-[48px] sm:text-[64px] lg:text-[128px] text-center tracking-[-1.5px] sm:tracking-[-2px] lg:tracking-[-3.84px] text-[#d2d2d2] leading-[0.95] select-none"
              style="font-family: var(--font-family-platypi);"
            >
              {topic.name}
            </div>
          </button>
        {/each}
      </div>
    </div>

    <!-- Description Text -->
    <div
      class="font-light text-[18px] lg:text-[24px] pt-6 pl-[120px] tracking-[-0.12px] text-[#d2d2d2] leading-[1.5] max-w-[791px] transition-opacity duration-300"
      style="font-family: 'Outfit', sans-serif;"
    >
      {activeTopic.description}
    </div>
  </div>
</section>
