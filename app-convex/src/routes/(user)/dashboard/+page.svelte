<script lang="ts">
  import { goto } from '$app/navigation';

  import { useDoubleCheckClient } from '$lib/client.svelte';
  import Action from '$lib/components/dashboard/Action.svelte';
  import Header from '$lib/components/dashboard/Header.svelte';
  import SessionList from '$lib/components/dashboard/SessionList.svelte';
  import { modals } from '$lib/modals.svelte';

  const client = useDoubleCheckClient();
  const sessionCollection = client.listSessions(10);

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

<div class="bg-app-bg070e0e] min-h-screen w-full">
  <div
    class="bg-[#030304] flex flex-col gap-[10px] items-start p-[10px] w-full min-h-screen"
  >
    <Header onLogout={() => client.logout()} />

    <!-- Main Content -->
    <div
      class="flex gap-[16px] flex-1 items-start justify-center px-[50px] py-0 w-full"
    >
      <div
        class="flex flex-col gap-[16px] items-center justify-center w-full max-w-[762px]"
      >
        <!-- Action Cards Grid -->
        <div class="gap-[16px] h-[198px] grid grid-cols-4 items-start w-full">
          <Action
            title="Start new session"
            icon="plus"
            onclick={() => client.startSession()}
          />
          <Action
            title="Credits"
            icon="coins"
            disabled
            balance={client.balance}
          />
          <Action
            title="Redeem credits"
            icon="coins"
            onclick={handleRedeemCredits}
          />
          <Action title="Settings" icon="gear" onclick={handleSettings} />
        </div>

        <SessionList
          {sessionCollection}
          onSessionClick={(sessionId) =>
            goto(`/session/${sessionId}`, { replaceState: false })}
        />
      </div>
    </div>
  </div>
</div>
