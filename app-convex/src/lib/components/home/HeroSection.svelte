<script lang="ts">
  import TypewriterAnimation from './TypewriterAnimation.svelte';

  interface Props {
    onGetStarted?: () => void;
  }

  let { onGetStarted }: Props = $props();
</script>

<div
  class="flex flex-col lg:flex-row items-center justify-center gap-6 lg:gap-10 px-5 lg:px-24 py-0 lg:py-16 w-full min-h-[50vh] lg:min-h-0"
>
  <!-- Typewriter Animation: Desktop only -->
  <div class="hidden lg:block">
    <TypewriterAnimation />
  </div>

  <!-- Content -->
  <div
    class="flex flex-col gap-4 lg:gap-2.5 items-center lg:items-start text-center lg:text-left lg:ml-4 lg:shrink-0 max-w-md lg:max-w-none"
  >
    <!-- Heading -->
    <div
      class="font-family-platypi flex flex-col font-semibold text-offwhite text-4xl lg:text-[70px] leading-[1.05] tracking-tight lg:tracking-[-1.5px] lg:min-w-[400px]"
    >
      <p>Don't trust</p>
      <p class="font-normal italic">everything</p>
      <p>you hear.</p>
    </div>

    <!-- Description -->
    <div
      class="my-1 lg:my-5 font-family-outfit font-light text-offwhite text-sm lg:text-xl flex flex-col leading-relaxed lg:leading-8"
    >
      Vast and fast fact-checking for your pocket.
    </div>

    <!-- Get Started Button -->
    <button
      onclick={onGetStarted}
      class="bg-white flex items-center justify-center gap-0.5 px-[1.5rem] lg:px-[2.5rem] h-9 lg:h-12 rounded-full font-family-afacad text-charcoal font-medium text-lg lg:text-2xl transition duration-200 hover:scale-[1.05] hover:cursor-pointer"
    >
      Get started
    </button>
  </div>
</div>
