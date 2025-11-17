<script lang="ts">
  import '../app.css';
  import favicon from '$lib/assets/favicon.svg';
  import { createSvelteAuthClient } from '@mmailaender/convex-better-auth-svelte/svelte';
  import { authClient } from '$lib/auth-client';
  import ModalManager from '$lib/components/modals/ModalManager.svelte';

  import type { LayoutProps } from './$types';

  let { data, children }: LayoutProps = $props();

  createSvelteAuthClient({ authClient });
</script>

<svelte:head>
  <link rel="icon" href={favicon} />
</svelte:head>

<ModalManager currentUser={data.currentUser} />

{@render children?.()}
