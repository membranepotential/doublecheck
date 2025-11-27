<script lang="ts">
  import CoinsIcon from './assets/icon-coins.svg?raw';
  import SettingsIcon from './assets/icon-settings.svg?raw';
  import PlusIcon from './assets/icon-plus.svg?raw';
  import ToolButton from './ToolButton.svelte';

  interface Props {
    onStartSession: () => void;
    onRedeemCredits: () => void;
    onSettings: () => void;
  }

  let { onStartSession, onRedeemCredits, onSettings }: Props = $props();
</script>

<!-- Desktop Only: Action Bar -->
<div
  class="hidden lg:flex w-full gap-[16px] items-center justify-start lg:px-[32px] py-[16px]"
>
  <!-- Redeem Credits Button -->
  <ToolButton
    label="Redeem Credits"
    icon={CoinsIcon}
    onclick={onRedeemCredits}
  />

  <!-- Settings Button -->
  <ToolButton label="Settings" icon={SettingsIcon} onclick={onSettings} />

  <div class="ml-auto">
    <!-- Start Session Button -->
    <ToolButton
      label="Start Session"
      icon={PlusIcon}
      onclick={onStartSession}
      side="right"
    />
  </div>
</div>
