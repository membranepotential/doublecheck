<script lang="ts">
  interface Props {
    text: string;
    delay?: number;
    staggerDelay?: number;
  }

  let { text, delay = 200, staggerDelay = 150 }: Props = $props();

  let textLines = $state<string[]>([]);
  let visibleLines = $state<boolean[]>([]);
  let lineOpacities = $state<number[]>([]);
  let textContainerHeight = $state('auto');
  let measuringElement = $state<HTMLDivElement>();

  // Effect 1: Split text into lines
  $effect(() => {
    if (text && text.length > 0) {
      // Split text into lines (simple word-based splitting for now)
      const words = text.split(' ');
      const maxWordsPerLine = Math.ceil(words.length / 3); // Approximate 3 lines
      const lines: string[] = [];

      for (let i = 0; i < words.length; i += maxWordsPerLine) {
        lines.push(words.slice(i, i + maxWordsPerLine).join(' '));
      }

      textLines = lines;
      visibleLines = new Array(lines.length).fill(false);
      lineOpacities = new Array(lines.length).fill(0);
    }
  });

  // Effect 2: Measure height and start animation after lines are set
  $effect(() => {
    if (textLines.length > 0 && measuringElement) {
      // Calculate and fix the height based on the same lines
      const measuredHeight = measuringElement.offsetHeight;
      textContainerHeight = `${measuredHeight}px`;

      // Start line animation after delay
      setTimeout(() => {
        // Animate each line with stagger
        textLines.forEach((_, index) => {
          setTimeout(() => {
            visibleLines[index] = true;
            setTimeout(() => {
              lineOpacities[index] = 1;
            }, 50);
          }, index * staggerDelay);
        });
      }, delay);
    }
  });
</script>

<div class="relative w-full">
  <!-- Hidden measuring element - renders same lines as visible container -->
  <div
    class="font-family-platypi font-semibold text-[#d2d2d2] text-[36px] lg:text-[48px] tracking-[-1.2px] w-full leading-[1.1] absolute opacity-0 pointer-events-none invisible"
    style="top: 0; left: 0;"
    bind:this={measuringElement}
  >
    {#if textLines.length > 0}
      {#each textLines as line (line)}
        <div>{line}</div>
      {/each}
    {/if}
  </div>

  <!-- Actual text container with fixed height -->
  <div
    class="font-family-platypi font-semibold text-[#d2d2d2] text-[36px] lg:text-[48px] tracking-[-1.2px] w-full leading-[1.1]"
    style="height: {textContainerHeight};"
  >
    {#if textLines.length > 0}
      {#each textLines as line, index (index)}
        {#if visibleLines[index]}
          <div
            class="transform transition-all ease-both duration-700"
            style="opacity: {lineOpacities[
              index
            ]}; transform: translateY({lineOpacities[index] === 1 ? 0 : 20}px);"
          >
            {line}
          </div>
        {/if}
      {/each}
    {:else}
      "{text || 'Loading...'}"
    {/if}
  </div>
</div>
