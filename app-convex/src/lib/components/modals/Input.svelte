<script lang="ts">
  import type { HTMLInputAttributes } from 'svelte/elements';

  type Props = {
    value: string;
    label: string;
  } & HTMLInputAttributes;

  let { value = $bindable(), label, ...restProps }: Props = $props();

  let inputRef = $state<HTMLInputElement>();
</script>

<div>
  <label
    for={inputRef?.id}
    class="block text-sm text-app-primary font-family-afacad mb-1"
  >
    {label}
  </label>
  <input
    bind:this={inputRef}
    bind:value
    class="w-full bg-stone-800 border border-stone-700 text-offwhite text-sm px-3 py-2 font-family-afacad rounded focus:ring-1 focus:ring-app-primary focus:border-app-primary transition-all"
    {...restProps}
  />
</div>
