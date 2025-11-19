<script lang="ts">
  import type { EnhancedSession } from '$convex/session';
  import type { PaginatedCollection } from '$lib/pagination.svelte';

  interface Props {
    sessionCollection: PaginatedCollection<EnhancedSession>;
    onSessionClick: (sessionId: string) => void;
  }

  let { sessionCollection, onSessionClick }: Props = $props();

  interface FormattedSession {
    _id: string;
    name: string;
    date: string;
    time: string;
    duration: string;
    statements: number;
    topics: any[];
  }

  function formatSessionForDisplay(session: EnhancedSession): FormattedSession {
    const startTime = new Date(session.startTime || session._creationTime);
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
    const durationMinutes = Math.ceil((session.duration || 0) / (1000 * 60));
    const durationText =
      durationMinutes > 0 ? `${durationMinutes} min` : 'Less than 1 min';

    // Calculate statements count from topics
    const statementCount = session.topics?.length || 0;

    return {
      _id: session._id,
      name: session.displayName || 'Session',
      date: formattedDate,
      time: formattedTime,
      duration: durationText,
      statements: statementCount,
      topics: session.topics,
    };
  }

  let sessions = $derived(sessionCollection.items);
  let formattedSessions: FormattedSession[] = $derived(
    sessions.map((session) => formatSessionForDisplay(session)),
  );

  let bottomObserver: HTMLDivElement | null = $state(null);

  $effect(() => {
    if (!bottomObserver) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry.isIntersecting && !sessionCollection.isDone) {
          sessionCollection.loadMore();
        }
      },
      {
        rootMargin: '100px',
      },
    );

    observer.observe(bottomObserver);

    return () => {
      observer.disconnect();
    };
  });
</script>

<div class="flex gap-[16px] h-[320px] items-start w-full">
  <div class="flex flex-1 flex-col gap-[16px] items-start">
    <!-- Section Header -->
    <div class="flex gap-[4px] h-[32px] items-center w-full">
      <div class="flex gap-[8px] h-[13px] items-center w-[282px]">
        <!-- Pin Icon -->
        <div class="h-[12.5px] w-[9px]">
          <svg width="9" height="13" viewBox="0 0 9 13" fill="none">
            <path
              d="M4.5 0.5L8.5 4.5L4.5 12.5L0.5 4.5L4.5 0.5Z"
              fill="#8b8b8b"
            />
          </svg>
        </div>
        <p
          class="font-['Outfit'] font-normal text-[#8b8b8b] text-[14px] tracking-[2.8px] leading-[14px] w-[237px]"
        >
          PAST SESSIONS ({sessions.length})
        </p>
      </div>
    </div>

    <!-- Sessions List -->
    <div class="flex flex-col gap-[10px] items-start w-full">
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
                    class="font-['Outfit'] font-semibold text-[20px] text-white leading-[1.2] text-left"
                  >
                    {session.name}
                  </p>
                </div>
                <!-- Session Details -->
                <div class="flex gap-[12px] items-center">
                  <p
                    class="font-['Outfit'] font-normal text-[14px] text-[#b8b8b8] leading-[1.5]"
                  >
                    {session.date} at {session.time}
                  </p>
                  <span class="text-[#666666]">•</span>
                  <p
                    class="font-['Outfit'] font-normal text-[14px] text-[#b8b8b8] leading-[1.5]"
                  >
                    {session.duration}
                  </p>
                  {#if session.statements > 0}
                    <span class="text-[#666666]">•</span>
                    <p
                      class="font-['Outfit'] font-normal text-[14px] text-[#b8b8b8] leading-[1.5]"
                    >
                      {session.statements} statement{session.statements === 1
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

      <!-- Intersection Observer Target -->
      <div bind:this={bottomObserver} class="h-[1px] w-full"></div>
    </div>
  </div>
</div>
