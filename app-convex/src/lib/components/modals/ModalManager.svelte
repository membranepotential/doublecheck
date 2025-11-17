<script lang="ts">
  import { modals } from '$lib/modals.svelte';
  import type { User } from '$convex/auth';

  import AuthModal from './AuthModal.svelte';
  import SessionWizardModal from './SessionWizardModal.svelte';
  import InsufficientCreditsModal from './InsufficientCreditsModal.svelte';
  import RedeemCreditsModal from './RedeemCreditsModal.svelte';

  interface Props {
    currentUser: User | null;
  }

  let { currentUser }: Props = $props();
</script>

<!-- Render active modal based on store state -->
{#if modals.current === 'auth'}
  <AuthModal {currentUser} />
{:else if modals.current === 'sessionWizard'}
  <SessionWizardModal />
{:else if modals.current === 'insufficientCredits'}
  <InsufficientCreditsModal />
{:else if modals.current === 'redeemCredits'}
  <RedeemCreditsModal />
{/if}
