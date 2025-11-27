<script lang="ts">
  import { goto } from '$app/navigation';
  import { resolve } from '$app/paths';

  import type { Statement } from '$convex/statement';
  import StatusBadge from '../StatusBadge.svelte';

  interface Props {
    statement: Statement;
  }

  let { statement }: Props = $props();

  async function handleStatementClick() {
    const path = resolve('/fact/[statement]', { statement: statement._id });
    await goto(path);
  }
</script>

<button
  class="w-[40dvw] max-w-[18rem] bg-app-card flex flex-col items-start gap-4 p-4 md:p-6 rounded-sm shrink-0 hover:brightness-115 transition cursor-pointer text-left"
  onclick={() => handleStatementClick()}
>
  <!-- Status Badge -->
  <StatusBadge status={statement.check?.factual ?? 'processing'} />

  <!-- Statement Text -->
  <div
    class="font-light text-[#aeaeae] text-[16px] md:text-[20px] tracking-[-0.6px] font-family-platypi line-clamp-5 min-h-[5lh]"
  >
    "{statement.claim}"
  </div>
</button>
