<script lang="ts">
  import type { Snippet } from 'svelte';

  interface Props {
    fixed?: boolean;
    children: Snippet;
  }

  let { fixed = false, children }: Props = $props();
</script>

<header
  class="bg-app-bg border-b border-[#202020] h-[67px] w-full"
  class:fixed
  class:top-0={fixed}
  class:left-0={fixed}
  class:right-0={fixed}
  class:z-40={fixed}
>
  <div class="flex items-center h-full px-[20px] lg:px-[60px]">
    <!-- Logo -->
    <a href="/" aria-label="DoubleCheck home">
      <img
        alt="DoubleCheck"
        src="/assets/logo-mobile.svg"
        class="h-[14px] w-auto"
      />
    </a>

    {@render children()}
  </div>
</header>
