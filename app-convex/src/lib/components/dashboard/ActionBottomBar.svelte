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
  class="fixed bottom-0 left-0 right-0 z-50 h-20 border-t border-darkgray bg-app-bg"
>
  <div class="flex items-end justify-around w-full h-full">
    <ToolButton
      label="Redeem"
      icon={CoinsIcon}
      onclick={onRedeemCredits}
      side="top"
    />
    <ToolButton
      label="Start new session"
      icon={PlusIcon}
      onclick={onStartSession}
      side="top"
    />
    <ToolButton
      label="Settings"
      icon={SettingsIcon}
      onclick={onSettings}
      side="top"
    />
  </div>
</div>
