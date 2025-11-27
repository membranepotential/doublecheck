<script lang="ts">
  import BalanceDisplay from './BalanceDisplay.svelte';

  interface Props {
    balance: number;
    onLogout: () => void;
  }

  let { balance, onLogout }: Props = $props();
</script>

<div class="flex-1 flex items-center justify-end gap-[24px]">
  <!-- Balance Display -->
  <BalanceDisplay {balance} />

  <!-- Vertical Divider (Desktop Only) -->
  <div class="hidden lg:block w-[1px] h-[20px] bg-[#202020]"></div>

  <!-- Logout Button -->
  <button
    onclick={onLogout}
    class="font-medium text-offwhite text-[16px] lg:text-[18px] hover:text-white transition duration-200 cursor-pointer font-family-outfit"
    aria-label="Log out"
  >
    Log out
  </button>
</div>
