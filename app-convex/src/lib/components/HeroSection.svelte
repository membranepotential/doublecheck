<script lang="ts">
  import TypewriterAnimation from './TypewriterAnimation.svelte';

  interface Props {
    onGetStarted?: () => void;
  }

  let { onGetStarted }: Props = $props();
</script>

<!-- Hero Section -->
<!-- Desktop Version -->
<div
  class="hidden lg:flex gap-[40px] items-center justify-center px-[100px] py-0 size-full"
>
  <!-- Left: Typewriter Animation -->

  <TypewriterAnimation />

  <!-- Right: Content -->
  <div class="flex flex-col gap-[10px] items- shrink-0 max-w-[889px]">
    <!-- Heading -->
    <div
      class="flex flex-col font-semibold justify-center leading-[0.95] text-[#d2d2d2] text-[60px] tracking-[-1.5px] min-w-[400px] whitespace-pre-wrap"
      style="font-family: var(--font-family-platypi);"
    >
      <p class="mb-0">Don't trust</p>
      <p class="mb-0">
        <span
          class="font-normal italic"
          style="font-family: var(--font-family-platypi);">everything</span
        >
        <span> you hear.</span>
      </p>
    </div>

    <!-- Description -->
    <div
      class="flex flex-col font-normal justify-center leading-[0] min-w-full text-[#d2d2d2] text-[18px] w-[min-content]"
      style="font-family: 'Outfit', sans-serif;"
    >
      <p class="leading-[2] whitespace-pre-wrap">
        Welcome to QuickVerify, your go-to fact-checking service!
      </p>
    </div>

    <!-- Get Started Button -->
    <button
      onclick={onGetStarted}
      class="bg-white flex gap-[2px] h-[35px] items-center justify-center px-[10px] py-[24px] rounded-[20px] shrink-0 w-[136px] hover:opacity-80 transition-opacity"
    >
      <div
        class="flex flex-col font-normal justify-center leading-[0] text-[#1c1c1c] text-[16px] whitespace-nowrap"
        style="font-family: 'Afacad', sans-serif;"
      >
        <p class="leading-[14px]">Get started</p>
      </div>
      <div class="relative shrink-0 size-[15px]">
        <div class="absolute inset-[18.75%_12.5%]">
          <div class="absolute inset-0">
            <img
              alt="Arrow right"
              class="block max-w-none size-full"
              src="https://www.figma.com/api/mcp/asset/516e7d5b-0015-44a0-8331-8146ed8ec9cb"
            />
          </div>
        </div>
      </div>
    </button>
  </div>
</div>

<!-- Mobile Version -->
<div
  class="lg:hidden flex flex-col gap-[24px] items-center px-[20px] py-0 w-full"
>
  <!-- Content centered for mobile -->
  <div class="flex flex-col gap-[16px] items-center text-center max-w-[400px]">
    <!-- Heading -->
    <div
      class="flex flex-col font-semibold justify-center leading-[0.95] text-[#d2d2d2] text-[36px] tracking-[-1.08px] whitespace-pre-wrap"
      style="font-family: var(--font-family-platypi);"
    >
      <p class="mb-0">Don't trust</p>
      <p class="mb-0">
        <span
          class="font-normal italic"
          style="font-family: var(--font-family-platypi);">everything</span
        >
        <span> you </span>
      </p>
      <p>hear.</p>
    </div>

    <!-- Description -->
    <div
      class="flex flex-col font-normal justify-center text-[#d2d2d2] text-[14px]"
      style="font-family: 'Outfit', sans-serif;"
    >
      <p class="leading-[1.6] text-center">
        Welcome to QuickVerify, your go-to fact-checking service! We make
        verifying
      </p>
    </div>

    <!-- Get Started Button -->
    <button
      onclick={onGetStarted}
      class="bg-white flex gap-[2px] h-[35px] items-center justify-center px-[10px] py-[14px] rounded-[20px] w-[136px] hover:opacity-80 transition-opacity"
    >
      <div
        class="flex flex-col font-normal justify-center leading-[0] text-[#1c1c1c] text-[16px] whitespace-nowrap"
        style="font-family: 'Afacad', sans-serif;"
      >
        <p class="leading-[14px]">Get started</p>
      </div>
      <div class="relative shrink-0 size-[15px]">
        <div class="absolute inset-[18.75%_12.5%]">
          <div class="absolute inset-0">
            <img
              alt="Arrow right"
              class="block max-w-none size-full"
              src="https://www.figma.com/api/mcp/asset/516e7d5b-0015-44a0-8331-8146ed8ec9cb"
            />
          </div>
        </div>
      </div>
    </button>
  </div>
</div>
