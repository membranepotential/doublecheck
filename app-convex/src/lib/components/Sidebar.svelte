<script lang="ts">
  import { useQuery } from 'convex-svelte';
  import { api } from '$convex/_generated/api.js';
  import type { Id } from '$convex/_generated/dataModel.js';
  import type { User } from '$convex/auth';
  import SidebarCollapsed from './sidebar/SidebarCollapsed.svelte';
  import SidebarHeader from './sidebar/SidebarHeader.svelte';
  import SessionHistoryList from './sidebar/SessionHistoryList.svelte';
  import SidebarPagination from './sidebar/SidebarPagination.svelte';
  import SidebarUserSection from './sidebar/SidebarUserSection.svelte';

  interface Props {
    currentUser: User | null;
    onSessionSelect: (sessionId: Id<'sessions'>) => void;
    onAuthClick: () => void;
    isExpanded?: boolean;
  }

  let {
    currentUser,
    onSessionSelect,
    onAuthClick,
    isExpanded = $bindable(false),
  }: Props = $props();

  const ITEMS_PER_PAGE = 10;
  let currentPage = $state(0);

  // Get balance for authenticated user
  let balanceResponse = useQuery(api.credit.balance, {});
  let balance = $derived(balanceResponse?.data ?? null);

  // Query sessions with topics for this client
  const sessionsResponse = useQuery(api.session.getWithTopics, () => ({
    limit: ITEMS_PER_PAGE,
    offset: currentPage * ITEMS_PER_PAGE,
  }));

  // Pagination
  const totalSessions = $derived(sessionsResponse?.data?.total || 0);
  const totalPages = $derived(Math.ceil(totalSessions / ITEMS_PER_PAGE));
  const sessions = $derived(sessionsResponse?.data?.sessions ?? []);

  // Get user initials
  const userInitials = $derived.by(() => {
    if (!currentUser) return '';
    const name = currentUser.name || currentUser.email || '';
    const parts = name.split(' ');
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  });

  function nextPage() {
    if (currentPage < totalPages - 1) {
      currentPage++;
    }
  }

  function prevPage() {
    if (currentPage > 0) {
      currentPage--;
    }
  }

  function handleSessionClick(sessionId: Id<'sessions'>) {
    onSessionSelect(sessionId);
  }

  function toggleSidebar() {
    isExpanded = !isExpanded;
  }
</script>

<!-- Backdrop for mobile -->
{#if isExpanded}
  <div
    class="md:hidden fixed inset-0 bg-black/50 z-40 transition-opacity"
    onclick={toggleSidebar}
    role="button"
    tabindex="0"
    onkeydown={(e) => e.key === 'Escape' && toggleSidebar()}
  ></div>
{/if}

<aside
  class="fixed top-0 left-0 h-dvh bg-bg-dark border-r border-app-border z-50 transition-all duration-300 ease-in-out"
  class:w-80={isExpanded}
  class:w-0={!isExpanded}
  class:md:w-12={!isExpanded}
>
  <!-- Collapsed state (always rendered, positioned absolutely) -->
  <div
    class="absolute inset-0 flex flex-col transition-opacity duration-300"
    class:opacity-0={isExpanded}
    class:pointer-events-none={isExpanded}
  >
    <SidebarCollapsed {currentUser} {userInitials} onToggle={toggleSidebar} />
  </div>

  <!-- Expanded state (always rendered, positioned absolutely) -->
  <div
    class="absolute inset-0 flex flex-col transition-opacity duration-300"
    class:opacity-0={!isExpanded}
    class:pointer-events-none={!isExpanded}
  >
    <SidebarHeader onToggle={toggleSidebar} />

    {#if currentUser}
      <div class="flex-1 overflow-y-auto p-4">
        <SessionHistoryList
          {sessions}
          isLoading={!sessionsResponse?.data}
          onSessionClick={handleSessionClick}
        />

        <SidebarPagination
          {currentPage}
          {totalPages}
          onPrevPage={prevPage}
          onNextPage={nextPage}
        />
      </div>
    {:else}
      <div class="flex-1"></div>
    {/if}

    <SidebarUserSection {currentUser} {userInitials} {balance} {onAuthClick} />
  </div>
</aside>

<!-- Mobile expand button (only shown when collapsed on mobile) -->
{#if !isExpanded}
  <button
    onclick={toggleSidebar}
    class="md:hidden fixed top-4 left-4 z-50 p-2 bg-bg-dark border border-app-border rounded-lg transition-colors"
    aria-label="Open sidebar"
  >
    <svg
      class="w-5 h-5 text-app-secondary"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
    >
      <path
        stroke-linecap="round"
        stroke-linejoin="round"
        stroke-width="2"
        d="M4 6h16M4 12h16M4 18h16"
      ></path>
    </svg>
  </button>
{/if}
