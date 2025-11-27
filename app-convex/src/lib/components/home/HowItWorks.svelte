<script lang="ts">
  import chatIcon from './assets/chat.svg?raw';
  import doubleCheckIcon from './assets/double-check.svg?raw';
  import microphoneIcon from './assets/microphone.svg?raw';
  import microscopeIcon from './assets/microscope.svg?raw';

  interface Step {
    icon: string;
    iconAlt: string;
    fill?: string;
    accentedTitle?: string;
    title: string;
    content: string;
  }

  const steps: Step[] = [
    {
      icon: microphoneIcon,
      iconAlt: 'Microphone',
      title: 'Capture audio\nor text.',
      content:
        'Use your microphone to record live conversations or upload pre-recorded audio files.',
    },
    {
      icon: chatIcon,
      iconAlt: 'Chat',
      title: 'Extract\nstatements.',
      content:
        'AI automatically identifies and extracts factual claims from your audio content.',
    },
    {
      icon: microscopeIcon,
      iconAlt: 'Microscope',
      title: 'Gather\nresearch.',
      content:
        'Research and cross-reference claims against reliable sources and databases.',
    },
    {
      icon: doubleCheckIcon,
      iconAlt: 'Check',
      fill: 'var(--color-confirmed)',
      accentedTitle: 'Doublecheck',
      title: 'the facts.',
      content:
        'Get instant verification results with supporting evidence and source citations.',
    },
  ];
</script>

{#snippet card(step: Step)}
  <div
    class="border border-app-border flex flex-col gap-[10px] h-[197px] items-start justify-center px-[12px] py-[16px] rounded-[8px]"
  >
    <div class="flex items-center gap-3">
      <div
        class="relative shrink-0 ml-1 size-[1.6rem]"
        role="img"
        aria-label={step.iconAlt}
        style:fill={step.fill ?? 'white'}
      >
        <!-- eslint-disable-next-line svelte/no-at-html-tags -->
        {@html step.icon}
      </div>
      <div
        class="font-bold justify-center text-offwhite text-[20px] leading-tight font-family-outfit"
      >
        {#if step.accentedTitle}
          <p class="text-confirmed">{step.accentedTitle}</p>
        {/if}

        {#each step.title.split('\n') as line, index (index)}
          <p>{line}</p>
        {/each}
      </div>
    </div>
    <div
      class="flex flex-col font-light justify-center text-offwhite text-[16px] tracking-[-0.08px] leading-[1.5] w-full font-family-outfit"
    >
      <p>{step.content}</p>
    </div>
  </div>
{/snippet}

<div class="py-16 px-8">
  <div class="max-w-7xl mx-auto">
    <!-- Title -->
    <div class="text-center mb-12">
      <h2
        class="text-[44px] font-semibold text-offwhite mb-4 font-family-platypi"
      >
        How it works
      </h2>
      <div class="font-extralight text-[20px] text-offwhite font-family-outfit">
        <p>In 3 Minutes or less</p>
        <p>No credit card required</p>
      </div>
    </div>

    <!-- Steps Container -->
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {#each steps as step, idx (idx)}
        {@render card(step)}
      {/each}
    </div>
  </div>
</div>
