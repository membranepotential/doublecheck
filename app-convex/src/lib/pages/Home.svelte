<script lang="ts">
  import logo from '$lib/assets/logo.svg';
  import AudioSourceChooser, {
    type AudioSourceSelection,
  } from '$lib/components/AudioSourceChooser.svelte';

  interface Props {
    audioSource: AudioSourceSelection;
    dim?: boolean;
    onStart: () => void;
  }

  let { audioSource = $bindable(), dim = false, onStart }: Props = $props();
</script>

<main
  class="h-dvh flex flex-col items-center p-6 text-center transition-opacity duration-500"
  class:opacity-0={dim}
>
  <!-- Logo -->
  <div
    class="flex-1 flex items-center justify-center animate-pulse max-w-40 w-full py-4"
  >
    <img src={logo} alt="Doublecheck Logo" class="object-contain" />
  </div>

  <!-- Title & Subtitle -->
  <div class="shrink-0 py-4">
    <h1
      class="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-geist font-semibold text-app-primary mb-3 leading-tight w-full"
    >
      <span class="whitespace-wrap">Double<wbr />check</span>
    </h1>
    <p class="text-app-secondary font-afacad text-lg mb-4 max-w-xs mx-auto">
      Instant fact checking for your pocket.
    </p>
  </div>

  <!-- Audio source chooser -->
  <div class="shrink-0 mb-8">
    <AudioSourceChooser bind:value={audioSource} />
  </div>

  <!-- Start Button -->
  <div class="shrink-0">
    <button
      onclick={onStart}
      class="w-30 h-20 rounded-full bg-app-primary transition-all duration-300 hover:scale-105 hover:shadow-xl flex items-center justify-center shadow-lg cursor-pointer text-black font-afacad text-xl font-medium"
      aria-label="Start recording"
    >
      Start
    </button>
  </div>
</main>
