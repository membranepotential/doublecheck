<script lang="ts">
  import { modals } from '$lib/modals.svelte';

  import AuthModal from './AuthModal.svelte';
  import EndSessionDialog from './EndSessionDialog.svelte';
  import InsufficientCreditsModal from './InsufficientCreditsModal.svelte';
  import RedeemCreditsModal from './RedeemCreditsModal.svelte';
  import SessionWizardModal from './SessionWizardModal.svelte';
  import ShareDialog from './ShareDialog.svelte';

  const state = $derived(modals.state);
</script>

{#if state.type === 'auth'}
  <AuthModal {...state.data} />
{:else if state.type === 'sessionWizard'}
  <SessionWizardModal {...state.data} />
{:else if state.type === 'insufficientCredits'}
  <InsufficientCreditsModal {...state.data} />
{:else if state.type === 'redeemCredits'}
  <RedeemCreditsModal {...state.data} />
{:else if state.type === 'shareDialog'}
  <ShareDialog {...state.data} />
{:else if state.type === 'endSession'}
  <EndSessionDialog {...state.data} />
{/if}
