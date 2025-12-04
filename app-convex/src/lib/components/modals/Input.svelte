<script lang="ts">
  import type { ClassValue, HTMLInputAttributes } from 'svelte/elements';

  type Props = {
    value: string;
    label: string;
    class?: ClassValue;
  } & HTMLInputAttributes;

  let {
    value = $bindable(),
    label,
    class: classNames = '',
    ...restProps
  }: Props = $props();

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
    class={[
      'w-full bg-offwhite border border-darkgray text-black text-sm px-3 py-2 font-family-afacad rounded focus:bg-white focus:ring-1 focus:ring-app-primary focus:border-app-primary transition-all',
      classNames,
    ]}
    {...restProps}
  />
</div>
