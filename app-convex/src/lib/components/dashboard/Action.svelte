<script lang="ts">
  import Card from './Card.svelte';

  interface Props {
    title: string;
    icon: string;
    alt?: string;
    onclick?: () => void;
  }

  let { title, icon, alt, onclick }: Props = $props();
</script>

<button {onclick} class="cursor-pointer">
  <Card {title}>
    <div class="h-[74px] w-[75px] group-hover:opacity-80 transition-opacity">
      <img src={icon} {alt} class="w-full h-full" />
    </div>
  </Card>
</button>
