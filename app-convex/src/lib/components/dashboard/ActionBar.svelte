<script lang="ts">
  import CoinsIcon from './assets/icon-coins.svg?raw';
  import SettingsIcon from './assets/icon-settings.svg?raw';
  import PlusIcon from './assets/icon-plus.svg?raw';

  interface Props {
    onStartSession: () => void;
    onRedeemCredits: () => void;
    onSettings: () => void;
  }

  interface ToolConfig {
    label: string;
    icon: string;
    onclick: () => void;
    side?: 'left' | 'right';
  }

  let { onStartSession, onRedeemCredits, onSettings }: Props = $props();
</script>

{#snippet toolButton({ label, icon, onclick, side = 'left' }: ToolConfig)}
  <button
    class="flex items-center gap-[10px] px-[16px] py-[10px] rounded-2xl font-family-afacad font-normal text-offwhite hover:text-white text-[20px] lg:text-[22px] whitespace-nowrap hover:bg-app-card transition duration-200 cursor-pointer"
    {onclick}
  >
    {#if side === 'right'}
      <span> {label} </span>
    {/if}
    <div class="w-[22px] h-[22px]" aria-label={label}>
      <!-- eslint-disable-next-line svelte/no-at-html-tags -->
      {@html icon}
    </div>
    {#if side === 'left'}
      <span> {label} </span>
    {/if}
  </button>
{/snippet}

<!-- Desktop Only: Action Bar -->
<div
  class="hidden lg:flex w-full gap-[16px] items-center justify-start lg:px-[32px] py-[16px]"
>
  <!-- Redeem Credits Button -->
  {@render toolButton({
    label: 'Redeem Credits',
    icon: CoinsIcon,
    onclick: onRedeemCredits,
  })}

  <!-- Settings Button -->
  {@render toolButton({
    label: 'Settings',
    icon: SettingsIcon,
    onclick: onSettings,
  })}

  <div class="ml-auto">
    <!-- Start Session Button -->
    {@render toolButton({
      label: 'Start Session',
      icon: PlusIcon,
      onclick: onStartSession,
      side: 'right',
    })}
  </div>
</div>

<!-- Mobile Only: Fixed Bottom Action Bar -->
<div class="lg:hidden">
  <div
    class="fixed bottom-0 left-0 right-0 z-50 px-[12px] pb-[12px] pt-[16px] border-t border-app-border bg-app-bg"
  >
    <div class="flex items-start justify-between w-full">
      <!-- Left: Redeem Credits Icon -->
      {@render toolButton({
        label: 'Redeem',
        icon: CoinsIcon,
        onclick: onRedeemCredits,
        side: 'left',
      })}

      <!-- Right: Settings Icon -->
      {@render toolButton({
        label: 'Settings',
        icon: SettingsIcon,
        onclick: onSettings,
        side: 'right',
      })}
    </div>
  </div>

  <!-- Center: Start New Session - Large Circular Button with Label Below -->
  <div class="fixed bottom-0 w-full h-0 flex justify-center items-end z-80">
    <div
      class="flex flex-col items-center pb-6 gap-[8px] text-offwhite hover:text-white transition duration-200 cursor-pointer"
    >
      <button
        onclick={onStartSession}
        class="flex items-center justify-center w-[84px] h-[84px] bg-white rounded-full hover:scale-[1.05] transition duration-200 cursor-pointer"
        aria-label="Start new session"
      >
        <div class="w-[54px] h-[54px]">
          <!-- eslint-disable-next-line svelte/no-at-html-tags -->
          {@html PlusIcon}
        </div>
      </button>
      <span
        class="font-family-afacad font-normal text-[20px] whitespace-nowrap"
      >
        Start new session
      </span>
    </div>
  </div>
</div>
