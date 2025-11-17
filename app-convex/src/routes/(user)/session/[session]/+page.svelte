<script lang="ts">
  import { useQuery } from 'convex-svelte';
  import { goto } from '$app/navigation';

  import { modals } from '$lib/modals.svelte';
  import { api } from '$convex/_generated/api';
  import type { Id } from '$convex/_generated/dataModel';
  import type { AudioSourceSelection } from '$lib/audio/sources';
  import Results from '$lib/pages/Results.svelte';

  import { type PageProps } from './$types';

  let { params, data }: PageProps = $props();
  let sessionId = $derived(params.session as Id<'sessions'>);

  const balanceResponse = useQuery(
    api.credit.balance,
    {},
    { initialData: data.balance },
  );
  let balance = $derived(balanceResponse?.data ?? null);

  // Default audio source (microphone for existing sessions)
  let audioSource: AudioSourceSelection = { type: 'microphone' };

  function sessionReady() {
    // isLaunching = false;
    // isTransitioning = false;
  }

  async function exitSession() {
    // isLaunching = false;
    // isTransitioning = true;
    // loaderMessage = 'Returning to homepage...';

    // Navigate to main page without session
    await goto('/', { replaceState: false });
    // isTransitioning = false;
  }

  async function onInsufficientCredits() {
    const result = await modals.open('insufficientCredits', {
      availableCredits: balance ?? 0,
    });

    if (result?.action === 'redeem') {
      await modals.open('redeemCredits');
    }
  }
</script>

<Results
  {sessionId}
  {audioSource}
  onReady={sessionReady}
  exit={exitSession}
  {onInsufficientCredits}
/>
