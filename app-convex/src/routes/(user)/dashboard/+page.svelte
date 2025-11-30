<script lang="ts">
  import { goto } from '$app/navigation';
  import { resolve } from '$app/paths';

  import { useDoubleCheckClient } from '$lib/client.svelte';
  import DashboardHeaderActions from '$lib/components/dashboard/DashboardHeaderActions.svelte';
  import ActionTopBar from '$lib/components/dashboard/ActionTopBar.svelte';
  import ActionBottomBar from '$lib/components/dashboard/ActionBottomBar.svelte';
  import SessionList from '$lib/components/dashboard/SessionList.svelte';
  import Header from '$lib/components/Header.svelte';
  import { modals } from '$lib/modals.svelte';

  const client = useDoubleCheckClient();
  const sessionCollection = $derived(client.sessions);

  // Store and restore scroll position when navigating
  export const snapshot = {
    capture: () => {
      return { scrollX: window.scrollX, scrollY: window.scrollY };
    },
    restore: (data) => {
      setTimeout(() => {
        window.scrollTo(data.scrollX, data.scrollY);
      }, 0);
    },
  };

  async function handleRedeemCredits() {
    await modals.open('redeemCredits');
  }

  function handleSettings() {
    // TODO: Open settings modal/page
    console.log('Settings clicked');
  }
</script>

<div class="flex flex-col bg-app-bg w-full">
  <!-- Header with Balance -->
  <Header>
    <DashboardHeaderActions
      balance={client.balance}
      onLogout={() => client.logout()}
    />
  </Header>

  <!-- Action Bar -->
  <ActionTopBar
    onStartSession={() => client.startSession()}
    onRedeemCredits={handleRedeemCredits}
    onSettings={handleSettings}
  />

  <!-- Main Content -->
  <div class="flex flex-col flex-1 w-full lg:items-center">
    <div class="w-full lg:w-auto lg:px-[60px] mb-24 lg:mb-0">
      <SessionList
        {sessionCollection}
        onSessionClick={(sessionId) =>
          goto(resolve('/(user)/session/[session]', { session: sessionId }), {
            replaceState: false,
          })}
      />
    </div>
  </div>
</div>

<div class="lg:hidden">
  <ActionBottomBar
    onStartSession={() => client.startSession()}
    onRedeemCredits={handleRedeemCredits}
    onSettings={handleSettings}
  />
</div>
