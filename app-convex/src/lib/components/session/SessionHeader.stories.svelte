<script module>
  import { defineMeta } from '@storybook/addon-svelte-csf';

  import Header from '../Header.svelte';
  import SessionHeader from './SessionHeader.svelte';

  const { Story } = defineMeta({
    title: 'session/SessionHeader',
    component: SessionHeader,
    args: { sessionState: 'running', showControls: true },
  });
</script>

{#snippet template(args)}
  <Header>
    <SessionHeader {...args} />
  </Header>
{/snippet}

<Story name="Paused" {template} args={{ sessionState: 'running' }} />
