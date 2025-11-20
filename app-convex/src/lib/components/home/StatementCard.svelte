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
  class="bg-[#191919] flex flex-col gap-2.5 items-start pb-6 pt-[18px] px-4 rounded-sm shrink-0 hover:bg-[#1f1f1f] transition-colors cursor-pointer text-left"
  onclick={() => handleStatementClick()}
>
  <div class="flex gap-2.5 items-start w-full">
    <div class="flex flex-1 flex-col items-start justify-center">
      <div class="flex flex-col gap-2 items-start w-full">
        <!-- Status Badge -->
        <StatusBadge status={statement.check?.factual ?? 'processing'} />

        <!-- Statement Text -->
        <div class="flex items-start w-full">
          <div class="flex flex-1 flex-col items-start">
            <div
              class="flex flex-col font-light justify-center text-[#aeaeae] text-[16px] md:text-[20px] tracking-[-0.6px] w-full font-family-platypi"
            >
              <p class="leading-[1.1] mb-0">"{statement.claim}"</p>
            </div>
          </div>
        </div>

        <!-- Conclusion Text (if available) -->
        <!-- {#if statement.check?.conclusion} -->
        <!--   <div class="flex items-start w-full mt-2"> -->
        <!--     <div class="flex flex-1 flex-col items-start"> -->
        <!--       <div -->
        <!--         class="flex flex-col font-light justify-center text-app-secondary text-[12px] md:text-[14px] leading-[1.3] w-full overflow-hidden font-family-outfit" -->
        <!--       > -->
        <!--         <p -->
        <!--           class={[ -->
        <!--             'mb-0 conclusion-text', -->
        <!--             lineClamp && `line-clamp-${lineClamp}`, -->
        <!--           ]} -->
        <!--           style={lineClamp -->
        <!--             ? `display: -webkit-box; -webkit-line-clamp: ${lineClamp}; -webkit-box-orient: vertical; overflow: hidden; text-overflow: ellipsis;` -->
        <!--             : ''} -->
        <!--         > -->
        <!--           {statement.check.conclusion} -->
        <!--         </p> -->
        <!--       </div> -->
        <!--     </div> -->
        <!--   </div> -->
        <!-- {/if} -->
      </div>
    </div>
  </div>
</button>
