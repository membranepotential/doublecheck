<script lang="ts">
  import { modals } from '$lib/modals.svelte';

  import AuthModal from './AuthModal.svelte';
  import EndSessionDialog from './EndSessionDialog.svelte';
  import InsufficientCreditsModal from './InsufficientCreditsModal.svelte';
  import RedeemCreditsModal from './RedeemCreditsModal.svelte';
  import SessionWizardModal from './SessionWizardModal.svelte';
  import ShareDialog from './ShareDialog.svelte';
</script>

{#if modals.current === 'auth'}
  <AuthModal />
{:else if modals.current === 'sessionWizard'}
  <SessionWizardModal />
{:else if modals.current === 'insufficientCredits'}
  <InsufficientCreditsModal />
{:else if modals.current === 'redeemCredits'}
  <RedeemCreditsModal />
{:else if modals.current === 'shareDialog'}
  <ShareDialog />
{:else if modals.current === 'endSession'}
  <EndSessionDialog />
{/if}
