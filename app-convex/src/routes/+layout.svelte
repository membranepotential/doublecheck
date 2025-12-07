<script lang="ts">
  import { createSvelteAuthClient } from '@mmailaender/convex-better-auth-svelte/svelte';

  import '../app.css';

  import favicon from '$lib/assets/favicon.svg';
  import { authClient } from '$lib/auth-client';
  import { createDoubleCheckClient } from '$lib/client.svelte';
  import FullScreenLoader from '$lib/components/FullScreenLoader.svelte';
  import ModalManager from '$lib/components/modals/ModalManager.svelte';
  import type { LayoutProps } from './$types';

  let { data, children }: LayoutProps = $props();

  createSvelteAuthClient({ authClient, getServerState: () => data.authState });
  createDoubleCheckClient(() => data.currentUser);
</script>

<svelte:head>
  <link rel="icon" href={favicon} />
</svelte:head>

<FullScreenLoader />

<ModalManager>
  {@render children?.()}
</ModalManager>
