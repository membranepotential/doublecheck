<script module>
  import { defineMeta } from '@storybook/addon-svelte-csf';

  import SessionList from './SessionList.svelte';

  function generateSession(id) {
    const sessionId = `session${id}`;
    const startTime = new Date(Date.now() - id * 3600000);
    return {
      _id: sessionId,
      _creationTime: startTime.getTime(),
      name: `Session ${id}`,
      state: 'paused',
      sourceType: 'live',
      duration: { elapsed: Math.floor(Math.random() * 600000) },
      statements: Array.from(
        { length: Math.floor(Math.random() * 10) + 1 },
        (_, i) => ({
          _id: `statement${id}-${i + 1}`,
          _creationTime: startTime.getTime() + i * 60000,
          session: sessionId,
          topic: `Topic ${String.fromCharCode(65 + (i % 5))}`,
          claim: '',
        }),
      ),
    };
  }

  const sessionCollection = {
    items: Array.from({ length: 3 }, (_, i) => generateSession(i + 1)),
    loadMore: async () => {},
    isLoading: false,
    isDone: false,
    get length() {
      return this.items.length;
    },
  };

  const { Story } = defineMeta({
    title: 'dashboard/SessionList',
    component: SessionList,
    args: { sessionCollection },
  });
</script>

{#snippet template(args)}
  <div class="w-full flex flex-col items-center">
    <SessionList {...args} />
  </div>
{/snippet}

<Story name="Default" {template} />

<Story
  name="No sessions"
  {template}
  args={{
    sessionCollection: {
      ...sessionCollection,
      items: [],
      isDone: true,
    },
  }}
/>

<Story
  name="Initial load"
  {template}
  args={{
    sessionCollection: {
      ...sessionCollection,
      items: [],
      isLoading: true,
    },
  }}
/>

<Story
  name="Subsequent load"
  {template}
  args={{
    sessionCollection: {
      ...sessionCollection,
      isLoading: true,
    },
  }}
/>
