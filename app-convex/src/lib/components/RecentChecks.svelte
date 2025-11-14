<script lang="ts">
  import { useQuery } from 'convex-svelte';
  import { api } from '$convex/_generated/api';
  import type { Statement } from '$convex/statement';
  import { goto } from '$app/navigation';
  import { onMount } from 'svelte';

  // Responsive state
  let isMobile = $state(false);
  let limit = $derived(isMobile ? 4 : 6);

  const recentStatementsResponse = useQuery(api.statement.getRecent, { limit });
  let statements = $derived(recentStatementsResponse?.data ?? []);

  function getStatusBadge(statement: Statement) {
    if (!statement.check) {
      return {
        label: 'Processing',
        icon: 'https://www.figma.com/api/mcp/asset/93aaa7f6-fc85-4a2b-b9ec-eb7abc50dfe6',
        color: '#989898',
        textColor: '#989898',
      };
    }

    switch (statement.check.factual) {
      case 'confirmed':
        return {
          label: 'Confirmed',
          icon: 'https://www.figma.com/api/mcp/asset/93aaa7f6-fc85-4a2b-b9ec-eb7abc50dfe6',
          color: '#2bbf7f',
          textColor: '#2bbf7f',
        };
      case 'refuted':
        return {
          label: 'Refuted',
          icon: 'https://www.figma.com/api/mcp/asset/93aaa7f6-fc85-4a2b-b9ec-eb7abc50dfe6',
          color: '#ff6e6e',
          textColor: '#ff6e6e',
        };
      case 'uncertain':
        return {
          label: 'Uncertain',
          icon: 'https://www.figma.com/api/mcp/asset/93aaa7f6-fc85-4a2b-b9ec-eb7abc50dfe6',
          color: '#ffa500',
          textColor: '#ffa500',
        };
      default:
        return {
          label: 'Processing',
          icon: 'https://www.figma.com/api/mcp/asset/93aaa7f6-fc85-4a2b-b9ec-eb7abc50dfe6',
          color: '#989898',
          textColor: '#989898',
        };
    }
  }

  // Create masonry layout with different column heights
  function createMasonryColumns(
    statements: Statement[],
    columnCount: number = 4,
  ) {
    const columns = Array(columnCount)
      .fill(null)
      .map(() => [] as Statement[]);

    statements.forEach((statement, index) => {
      const columnIndex = index % columnCount;
      columns[columnIndex].push(statement);
    });

    return columns;
  }

  // Get fixed line clamp based on card position for consistent heights
  function getFixedLineClamp(globalIndex: number, isMobile: boolean): number {
    if (isMobile) {
      // Mobile: 2 columns, alternate between medium and small
      const columnIndex = globalIndex % 2;
      const positionInColumn = Math.floor(globalIndex / 2);

      if (columnIndex === 0) {
        return positionInColumn === 0 ? 5 : 3; // medium, then small
      } else {
        return positionInColumn === 0 ? 7 : 4; // large, then medium
      }
    } else {
      // Desktop: 3 columns with specific pattern
      // Column 0: medium (4-6), small (2-3)
      // Column 1: large (7-9), medium (4-6)
      // Column 2: medium (4-6), small (2-3)
      const columnIndex = globalIndex % 3;
      const positionInColumn = Math.floor(globalIndex / 3);

      if (columnIndex === 0) {
        return positionInColumn === 0 ? 5 : 3; // medium, then small
      } else if (columnIndex === 1) {
        return positionInColumn === 0 ? 8 : 5; // large, then medium
      } else {
        // columnIndex === 2
        return positionInColumn === 0 ? 5 : 3; // medium, then small
      }
    }
  }

  // Responsive column count
  let columnCount = $derived(isMobile ? 2 : 3);
  let masonryColumns = $derived(createMasonryColumns(statements, columnCount));

  // Navigate to single statement view
  function handleStatementClick(statementId: string) {
    goto(`/fact/${statementId}`);
  }

  // Check if mobile on mount and window resize
  onMount(() => {
    const checkMobile = () => {
      isMobile = window.innerWidth < 768;
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);

    return () => {
      window.removeEventListener('resize', checkMobile);
    };
  });
</script>

<!-- Recent Checks Section -->
<div class="flex gap-[10px] items-start justify-center w-full px-[20px] py-0">
  <div
    class="flex flex-col gap-[10px] items-start justify-center max-w-[1200px] w-full"
  >
    <!-- Title Section -->
    <div
      class="flex flex-col gap-[10px] md:h-[236px] h-[180px] items-start justify-center w-full text-center"
    >
      <div
        class="flex flex-col font-medium md:h-[72px] h-[60px] justify-center text-[36px] md:text-[60px] text-neutral-50 w-full"
        style="font-family: 'Outfit', sans-serif;"
      >
        <p class="leading-[0.95] mb-0">Recent checks</p>
      </div>
      <div
        class="flex flex-col font-light justify-center text-[#d2d2d2] text-[18px] md:text-[24px] tracking-[-0.12px] w-full"
        style="font-family: 'Outfit', sans-serif;"
      >
        <p class="leading-[1.5] mb-0">
          Explore recent fact-checks from the community
        </p>
      </div>
    </div>

    <!-- Masonry Grid -->
    <div class="flex gap-[10px] items-end w-full">
      {#each masonryColumns as column, columnIndex}
        <div class="flex flex-1 flex-col gap-[10px] items-start w-full">
          {#each column as statement, positionIndex}
            {@const statusBadge = getStatusBadge(statement)}
            {@const globalIndex = columnIndex + positionIndex * columnCount}
            {@const lineClamp = getFixedLineClamp(globalIndex, isMobile)}
            <button
              class="bg-[#191919] flex flex-col gap-[10px] items-start pb-[24px] pt-[18px] px-[16px] rounded-[4px] w-full hover:bg-[#1f1f1f] transition-colors cursor-pointer text-left"
              onclick={() => handleStatementClick(statement._id)}
            >
              <div class="flex gap-[10px] items-start w-full">
                <div class="flex flex-1 flex-col items-start justify-center">
                  <div class="flex flex-col gap-[8px] items-start w-full">
                    <!-- Status Badge -->
                    <div class="flex gap-[4px] h-[23px] items-center w-full">
                      <div class="flex gap-[2px] items-center">
                        <div
                          class="flex items-center justify-center pl-[4px] pr-[7px] py-[4px] rounded-[2px] size-[17px]"
                        >
                          <div class="mr-[-3px] relative size-[13px]">
                            <div
                              class="absolute inset-[15.63%_3.12%_12.51%_6.27%]"
                            >
                              <svg
                                width="13"
                                height="13"
                                viewBox="0 0 13 13"
                                fill="none"
                                xmlns="http://www.w3.org/2000/svg"
                              >
                                <path
                                  d="M11.375 3.25L4.875 9.75L1.625 6.5"
                                  stroke={statusBadge.color}
                                  stroke-width="1.5"
                                  stroke-linecap="round"
                                  stroke-linejoin="round"
                                />
                              </svg>
                            </div>
                          </div>
                        </div>
                        <div
                          class="flex flex-col font-normal justify-center text-[14px] w-[71px]"
                          style="font-family: 'Outfit', sans-serif; color: {statusBadge.textColor};"
                        >
                          <p class="leading-[20px] mb-0">{statusBadge.label}</p>
                        </div>
                      </div>
                    </div>

                    <!-- Statement Text -->
                    <div class="flex items-start w-full">
                      <div class="flex flex-1 flex-col items-start">
                        <div
                          class="flex flex-col font-light justify-center text-[#aeaeae] text-[16px] md:text-[20px] tracking-[-0.6px] w-full"
                          style="font-family: var(--font-family-platypi);"
                        >
                          <p class="leading-[1.1] mb-0">"{statement.claim}"</p>
                        </div>
                      </div>
                    </div>

                    <!-- Conclusion Text (if available) -->
                    {#if statement.check?.conclusion}
                      <div class="flex items-start w-full mt-2">
                        <div class="flex flex-1 flex-col items-start">
                          <div
                            class="flex flex-col font-light justify-center text-[#888888] text-[12px] md:text-[14px] leading-[1.3] w-full overflow-hidden"
                            style="font-family: 'Outfit', sans-serif;"
                          >
                            <p
                              class="mb-0 conclusion-text"
                              style="display: -webkit-box; -webkit-line-clamp: {lineClamp}; -webkit-box-orient: vertical; overflow: hidden; text-overflow: ellipsis;"
                            >
                              {statement.check.conclusion}
                            </p>
                          </div>
                        </div>
                      </div>
                    {/if}
                  </div>
                </div>
              </div>
            </button>
          {/each}
        </div>
      {/each}
    </div>
  </div>
</div>
