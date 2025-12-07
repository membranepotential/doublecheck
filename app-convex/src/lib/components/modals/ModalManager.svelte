<script lang="ts">
  import type { Snippet } from 'svelte';

  import { modals } from '$lib/modals.svelte';

  interface Props {
    children: Snippet;
  }

  let { children }: Props = $props();

  import AuthModal from './AuthModal.svelte';
  import InsufficientCreditsModal from './InsufficientCreditsModal.svelte';
  import RedeemCreditsModal from './RedeemCreditsModal.svelte';
  import SessionWizardModal from './SessionWizardModal.svelte';
  import SettingsModal from './SettingsModal.svelte';
  import ShareDialog from './ShareDialog.svelte';
  import ErrorMessage from './ErrorMessage.svelte';

  const state = $derived(modals.state);
</script>

<div inert={state.type !== null}>
  {@render children?.()}
</div>

{#if state.type === 'auth'}
  <AuthModal {...state.data} />
{:else if state.type === 'sessionWizard'}
  <SessionWizardModal {...state.data} />
{:else if state.type === 'insufficientCredits'}
  <InsufficientCreditsModal {...state.data} />
{:else if state.type === 'redeemCredits'}
  <RedeemCreditsModal {...state.data} />
{:else if state.type === 'settingsModal'}
  <SettingsModal {...state.data} />
{:else if state.type === 'shareDialog'}
  <ShareDialog {...state.data} />
{:else if state.type === 'errorMessage'}
  <ErrorMessage {...state.data} />
{/if}
