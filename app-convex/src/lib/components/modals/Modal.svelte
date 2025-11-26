<script lang="ts">
  import { type Snippet } from 'svelte';

  interface Props {
    title?: string;
    showCloseButton?: boolean;
    showHeader?: boolean;
    maxWidth?: 'sm' | 'md' | 'lg' | 'xl';
    backdropClass?: string;
    contentClass?: string;
    padding?: string;
    titleClass?: string;
    titleStyle?: string;
    onClose?: () => void;
    children: Snippet;
  }

  let {
    title,
    showCloseButton = true,
    showHeader = true,
    maxWidth = 'md',
    backdropClass = 'bg-black/80',
    contentClass = 'bg-app-bg border border-app-border rounded-lg relative',
    padding = 'p-6',
    titleClass = 'text-xl font-family-geist font-semibold text-white',
    titleStyle,
    onClose,
    children,
  }: Props = $props();

  function handleBackdropClick(event: MouseEvent) {
    if (event.target === event.currentTarget) {
      onClose?.();
    }
  }

  function handleKeydown(event: KeyboardEvent) {
    if (event.key === 'Escape') {
      onClose?.();
    }
  }

  const maxWidthClasses = {
    sm: 'max-w-sm',
    md: 'max-w-md',
    lg: 'max-w-lg',
    xl: 'max-w-xl',
  };
</script>

<div
  class="fixed inset-0 {backdropClass} z-50 flex items-center justify-center"
  onclick={handleBackdropClick}
  onkeydown={handleKeydown}
  role="button"
  tabindex="0"
>
  <div
    class="{contentClass} {padding} w-full {maxWidthClasses[maxWidth]}"
    onclick={(e) => e.stopPropagation()}
    onkeydown={(e) => e.stopPropagation()}
    role="dialog"
    tabindex="-1"
  >
    {#if showHeader && (title || showCloseButton)}
      <div class="flex items-center justify-between mb-6">
        {#if title}
          <h2 class={titleClass} style={titleStyle}>{title}</h2>
        {:else}
          <div></div>
        {/if}
        {#if showCloseButton}
          <button
            onclick={onClose}
            class="text-stone-400 hover:text-white transition-colors"
            aria-label="Close"
          >
            <svg
              class="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        {/if}
      </div>
    {/if}

    {@render children()}
  </div>
</div>
