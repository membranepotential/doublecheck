<script lang="ts">
  import Card from './Card.svelte';

  interface Props {
    balance: number;
  }

  let { balance }: Props = $props();
</script>

<Card title="Credits" disabled>
  <div class="flex items-center justify-center w-full">
    <p
      class="font-family-outfit font-semibold h-[80px] text-lightgray text-[64px] text-center leading-[1.5] w-[99px]"
    >
      {Math.floor(balance)}
    </p>
  </div>
</Card>
