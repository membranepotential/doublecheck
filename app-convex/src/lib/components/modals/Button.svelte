<script lang="ts">
  import type { Snippet } from 'svelte';
  import type { HTMLButtonAttributes } from 'svelte/elements';

  type Props = {
    children: Snippet<[]>;
  } & HTMLButtonAttributes;

  let { children, ...restProps }: Props = $props();
</script>

<button
  class="mt-4 h-10 w-full bg-offwhite text-charcoal font-family-afacad font-medium text-lg px-4 rounded transition duration-200 hover:brightness-125 hover:cursor-pointer disabled:brightness-50 disabled:cursor-not-allowed disabled:hover:scale-100"
  {...restProps}
>
  {@render children()}
</button>
