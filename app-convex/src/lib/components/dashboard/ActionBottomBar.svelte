<script lang="ts">
  import ToolButton from './ToolButton.svelte';
  import CoinsIcon from './assets/icon-coins.svg?raw';
  import PlusIcon from './assets/icon-plus.svg?raw';
  import SettingsIcon from './assets/icon-settings.svg?raw';

  interface Props {
    onRedeemCredits: () => void;
    onSettings: () => void;
    onStartSession: () => void;
  }

  let { onRedeemCredits, onSettings, onStartSession }: Props = $props();
</script>

<div
  class="fixed bottom-0 left-0 right-0 z-50 px-[12px] pb-[12px] pt-[16px] border-t border-app-border bg-app-bg"
>
  <div class="flex items-start justify-between w-full">
    <!-- Left: Redeem Credits Icon -->
    <ToolButton
      label="Redeem"
      icon={CoinsIcon}
      onclick={onRedeemCredits}
      side="left"
    />

    <!-- Right: Settings Icon -->
    <ToolButton
      label="Settings"
      icon={SettingsIcon}
      onclick={onSettings}
      side="right"
    />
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
    <span class="font-family-afacad font-normal text-[20px] whitespace-nowrap">
      Start new session
    </span>
  </div>
</div>
