<script lang="ts">
  import { useQuery } from 'convex-svelte';
  import { untrack } from 'svelte';
  import { api } from '$convex/_generated/api.js';
  import type { Id } from '$convex/_generated/dataModel.js';

  interface Props {
    sessionId: Id<'sessions'>;
  }

  interface CurrentCaption {
    id: string;
    text: string;
    final: boolean;
    receivedAt: number;
  }

  let { sessionId }: Props = $props();

  const captionsQuery = useQuery(api.caption.recent, {
    session: sessionId,
    n: 1,
  });
  const incomingCaptions = $derived(
    !captionsQuery.isLoading ? captionsQuery.data : [],
  );
  let currentCaption = $state<CurrentCaption | null>(null);

  // Process new captions
  $effect(() => {
    if (!incomingCaptions) return;

    untrack(() => {
      // Find the most recent final caption (highest start time)
      const latestFinalCaption = incomingCaptions
        .filter((caption) => caption.final)
        .reduce(
          (latest, caption) => {
            return !latest || caption.start > latest.start ? caption : latest;
          },
          null as (typeof incomingCaptions)[0] | null,
        );

      if (latestFinalCaption && latestFinalCaption.text.trim()) {
        const captionId = `${latestFinalCaption.session}-${latestFinalCaption.utterance}`;

        // Update current caption if it's new or changed
        if (
          !currentCaption ||
          currentCaption.id !== captionId ||
          currentCaption.text !== latestFinalCaption.text
        ) {
          currentCaption = {
            id: captionId,
            text: latestFinalCaption.text,
            final: latestFinalCaption.final,
            receivedAt: Date.now(),
          };
        }
      }
    });
  });
</script>

<div
  class="fixed top-[76px] left-0 right-0 w-full h-8 bg-card-bg/30 backdrop-blur border-b border-gray-600 overflow-hidden flex items-center justify-center z-30"
>
  {#if currentCaption}
    <div class="w-4/5 text-center">
      <div class={`text-xs text-app-primary truncate`}>
        {currentCaption.text}
      </div>
    </div>
  {/if}
</div>
