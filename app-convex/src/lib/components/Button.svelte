<script lang="ts">
  import type { Snippet } from 'svelte';
  import type { ClassValue, HTMLButtonAttributes } from 'svelte/elements';

  type Props = {
    class?: ClassValue;
    children: Snippet<[]>;
  } & HTMLButtonAttributes;

  let { class: classNames = '', children, ...restProps }: Props = $props();
</script>

<button
  class={[
    'bg-white text-charcoal font-family-afacad font-medium text-lg px-4 rounded',
    'transition-all duration-200 hover:bg-offwhite cursor-pointer',
    'disabled:brightness-50 disabled:cursor-not-allowed disabled:hover:scale-100',
    classNames,
  ]}
  {...restProps}
>
  {@render children()}
</button>
