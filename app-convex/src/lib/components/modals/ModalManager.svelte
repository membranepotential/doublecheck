<script lang="ts">
  import { modals } from '$lib/modals.svelte';

  import AuthModal from './AuthModal.svelte';
  import InsufficientCreditsModal from './InsufficientCreditsModal.svelte';
  import RedeemCreditsModal from './RedeemCreditsModal.svelte';
  import SessionWizardModal from './SessionWizardModal.svelte';
</script>

{#if modals.current === 'auth'}
  <AuthModal />
{:else if modals.current === 'sessionWizard'}
  <SessionWizardModal />
{:else if modals.current === 'insufficientCredits'}
  <InsufficientCreditsModal />
{:else if modals.current === 'redeemCredits'}
  <RedeemCreditsModal />
{/if}
