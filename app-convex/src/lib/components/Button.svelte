<script lang="ts">
  import type { Snippet } from 'svelte';
  import type { ClassValue, HTMLButtonAttributes } from 'svelte/elements';

  type Props = {
    secondary?: boolean;
    class?: ClassValue;
    children: Snippet<[]>;
  } & HTMLButtonAttributes;

  let {
    secondary = false,
    class: classNames = '',
    children,
    ...restProps
  }: Props = $props();
</script>

<button
  class={[
    secondary
      ? 'bg-darkgray text-offwhite hover:brightness-110'
      : 'bg-white text-charcoal hover:brightness-90',
    'h-10 font-family-afacad font-medium text-lg px-4 rounded transition-all duration-200 cursor-pointer',
    'disabled:brightness-50 disabled:cursor-not-allowed disabled:hover:scale-100',
    classNames,
  ]}
  {...restProps}
>
  {@render children()}
</button>
