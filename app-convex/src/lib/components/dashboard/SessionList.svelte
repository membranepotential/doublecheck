<script lang="ts">
  import type { SessionView } from '$convex/types';
  import type { PaginatedCollection } from '$lib/pagination.svelte';

  interface Props {
    sessionCollection: PaginatedCollection<SessionView>;
    onSessionClick: (sessionId: string) => void;
  }

  let { sessionCollection, onSessionClick }: Props = $props();

  interface FormattedSession {
    _id: string;
    name: string;
    date: string;
    time: string;
    duration: string;
    statementCount: number;
    topics: string[];
  }

  function formatSessionForDisplay(session: SessionView): FormattedSession {
    const startTime = new Date(session._creationTime);
    const formattedDate = startTime.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
    const formattedTime = startTime.toLocaleTimeString('en-GB', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });

    // Format actual duration in minutes from session data
    const durationMinutes = Math.ceil(
      (session.duration.elapsed || 0) / (1000 * 60),
    );
    const durationText =
      durationMinutes > 0 ? `${durationMinutes} min` : 'Less than 1 min';

    const topics = Array.from(
      new Set(session.statements.map((stmt) => stmt.topic)),
    );

    return {
      _id: session._id,
      name: session.name || 'Session',
      date: formattedDate,
      time: formattedTime,
      duration: durationText,
      statementCount: session.statements.length,
      topics,
    };
  }

  let sessions = $derived(sessionCollection.items);
  let formattedSessions: FormattedSession[] = $derived(
    sessions.map((session) => formatSessionForDisplay(session)),
  );

  let bottomObserver = $state<HTMLDivElement>();

  $effect(() => {
    if (bottomObserver) {
      const observer = new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting && !sessionCollection.isDone) {
          sessionCollection.loadMore();
        }
      });

      observer.observe(bottomObserver);
      return () => observer.disconnect();
    }
  });

  // Automatically load more sessions if the bottom observer is visible and there are more items
  // This ensures the page is filled with content even if initial load doesn't fill the viewport
  $effect(() => {
    if (!bottomObserver || sessionCollection.isDone) {
      return;
    }

    let timeoutId: ReturnType<typeof setTimeout> | undefined;

    const checkAndLoadMore = () => {
      if (!bottomObserver || sessionCollection.isDone) {
        return;
      }

      const rect = bottomObserver.getBoundingClientRect();
      const isVisible = rect.top < window.innerHeight && rect.bottom >= 0;

      if (isVisible) {
        sessionCollection.loadMore();
        // Schedule next check after a delay to allow DOM updates
        timeoutId = setTimeout(checkAndLoadMore, 100);
      }
    };

    // Initial check
    checkAndLoadMore();

    // Cleanup function to clear any pending timeout
    return () => {
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
    };
  });
</script>

<!-- Section Header -->
<div class="flex w-full ml-[20px] mb-4">
  <div class="flex flex-1 gap-[8px] items-start">
    <!-- Pin Icon -->
    <div class="h-[12.5px] w-[9px]">
      <svg viewBox="0 0 9 13" fill="none">
        <path d="M4.5 0.5L8.5 4.5L4.5 12.5L0.5 4.5L4.5 0.5Z" fill="#8b8b8b" />
      </svg>
    </div>
    <p
      class="font-family-outfit font-normal text-[#8b8b8b] text-[14px] tracking-[2.8px] leading-[14px]"
    >
      PAST SESSIONS ({sessions.length})
    </p>
  </div>
</div>

<!-- Mobile: Flat List with Borders -->
<div class="flex flex-col w-full lg:hidden">
  {#each formattedSessions as session (session._id)}
    <button
      onclick={() => onSessionClick(session._id)}
      class="flex items-center justify-between w-full px-[20px] py-[16px] hover:bg-app-card transition-colors border-t border-[#202020] cursor-pointer"
    >
      <div class="flex flex-col gap-[4px] flex-1">
        <!-- Session Name -->
        <p
          class="font-family-outfit font-semibold text-[20px] text-white leading-[1.2] text-left"
        >
          {session.name}
        </p>
        <!-- Session Details -->
        <div class="flex gap-[12px] items-center">
          <p
            class="font-family-outfit font-normal text-[14px] text-[#b8b8b8] leading-[1.5]"
          >
            {session.date} at {session.time}
          </p>
          <span class="text-[#666666]">•</span>
          <p
            class="font-family-outfit font-normal text-[14px] text-[#b8b8b8] leading-[1.5]"
          >
            {session.duration}
          </p>
          {#if session.statementCount > 0}
            <span class="text-[#666666]">•</span>
            <p
              class="font-family-outfit font-normal text-[14px] text-[#b8b8b8] leading-[1.5]"
            >
              {session.statementCount} statement{session.statementCount === 1
                ? ''
                : 's'}
            </p>
          {/if}
        </div>
      </div>
      <!-- Arrow Icon -->
      <div class="w-[23px] h-[23px] flex-shrink-0">
        <svg width="23" height="23" viewBox="0 0 23 23" fill="none">
          <path
            d="M8.625 6.125L13.875 11.5L8.625 16.875"
            stroke="white"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
      </div>
    </button>
  {/each}
</div>

<!-- Desktop: Card List -->
<div class="hidden lg:flex lg:flex-col lg:gap-[10px] lg:items-start lg:w-full">
  {#each formattedSessions as session (session._id)}
    <div class="flex gap-[16px] items-center min-w-[250px] w-[762px]">
      <button
        onclick={() => onSessionClick(session._id)}
        class="bg-[#191919] flex flex-1 gap-[10px] items-start overflow-hidden px-[16px] py-[10px] rounded-[10px] hover:bg-[#202020] transition-colors"
      >
        <div class="flex flex-1 items-center justify-between">
          <div class="flex flex-col gap-[4px]">
            <!-- Session Name -->
            <div class="flex gap-[8px] items-center">
              <p
                class="font-family-outfit font-semibold text-[20px] text-white leading-[1.2] text-left"
              >
                {session.name}
              </p>
            </div>
            <!-- Session Details -->
            <div class="flex gap-[12px] items-center">
              <p
                class="font-family-outfit font-normal text-[14px] text-[#b8b8b8] leading-[1.5]"
              >
                {session.date} at {session.time}
              </p>
              <span class="text-[#666666]">•</span>
              <p
                class="font-family-outfit font-normal text-[14px] text-[#b8b8b8] leading-[1.5]"
              >
                {session.duration}
              </p>
              {#if session.statementCount > 0}
                <span class="text-[#666666]">•</span>
                <p
                  class="font-family-outfit font-normal text-[14px] text-[#b8b8b8] leading-[1.5]"
                >
                  {session.statementCount} statement{session.statementCount ===
                  1
                    ? ''
                    : 's'}
                </p>
              {/if}
            </div>
          </div>

          <!-- Arrow Icon -->
          <div
            class="flex gap-[2px] h-[23px] items-center justify-center px-[10px] py-[44px] rounded-[20px] w-[36px]"
          >
            <div class="w-[23px] h-[23px]">
              <svg width="23" height="23" viewBox="0 0 23 23" fill="none">
                <path
                  d="M8.625 6.125L13.875 11.5L8.625 16.875"
                  stroke="white"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                />
              </svg>
            </div>
          </div>
        </div>
      </button>
    </div>
  {/each}
</div>

<!-- Intersection Observer Target -->
<div bind:this={bottomObserver} class="h-px w-full"></div>
