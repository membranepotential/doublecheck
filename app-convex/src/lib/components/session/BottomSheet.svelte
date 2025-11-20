<script lang="ts">
  import { fade, fly } from 'svelte/transition';

  interface Props {
    opened: boolean;
    onClose: () => void;
    children?: import('svelte').Snippet;
  }

  let { opened, onClose, children }: Props = $props();

  // Drag state variables for bottom sheet
  let isDragging = $state(false);
  let startY = $state(0);
  let currentY = $state(0);
  let translateY = $state(0);

  // Drag handlers for bottom sheet
  function handleTouchStart(e: TouchEvent) {
    isDragging = true;
    startY = e.touches[0].clientY;
    currentY = e.touches[0].clientY;
  }

  function handleTouchMove(e: TouchEvent) {
    if (!isDragging) return;
    currentY = e.touches[0].clientY;
    const deltaY = currentY - startY;
    if (deltaY > 0) {
      translateY = deltaY;
    }
  }

  function handleTouchEnd() {
    if (!isDragging) return;
    isDragging = false;
    const deltaY = currentY - startY;
    // Close if dragged down more than 100px or flicked with velocity
    if (deltaY > 100) {
      close();
    } else {
      translateY = 0;
    }
  }

  function handleMouseDown(e: MouseEvent) {
    isDragging = true;
    startY = e.clientY;
    currentY = e.clientY;
  }

  function handleMouseMove(e: MouseEvent) {
    if (!isDragging) return;
    currentY = e.clientY;
    const deltaY = currentY - startY;
    if (deltaY > 0) {
      translateY = deltaY;
    }
  }

  function handleMouseUp() {
    if (!isDragging) return;
    isDragging = false;
    const deltaY = currentY - startY;
    if (deltaY > 100) {
      close();
    } else {
      translateY = 0;
    }
  }

  function close() {
    translateY = 0;
    onClose();
  }

  // Effect to handle document-level mouse events for dragging
  $effect(() => {
    if (isDragging) {
      const handleDocMouseMove = (e: MouseEvent) => handleMouseMove(e);
      const handleDocMouseUp = () => handleMouseUp();
      document.addEventListener('mousemove', handleDocMouseMove);
      document.addEventListener('mouseup', handleDocMouseUp);
      return () => {
        document.removeEventListener('mousemove', handleDocMouseMove);
        document.removeEventListener('mouseup', handleDocMouseUp);
      };
    }
  });

  // Reset translateY when opened changes
  $effect(() => {
    if (opened) {
      translateY = 0;
    }
  });
</script>

{#if opened}
  <!-- Fixed overlay background -->
  <div
    class="fixed inset-0 bg-black/50 z-50"
    transition:fade={{ duration: 200 }}
    onclick={close}
    onkeydown={(e) => e.key === 'Escape' && close()}
    role="button"
    tabindex="-1"
  >
    <!-- Slide-up panel container -->
    <div
      class="fixed bottom-0 left-0 right-0 h-4/5 bg-app-bg rounded-t-3xl overflow-hidden flex flex-col"
      style="transform: translateY({translateY}px); transition: {isDragging
        ? 'none'
        : 'transform 0.3s ease-out'};"
      transition:fly={{ y: '100%', duration: 300 }}
      onclick={(e) => e.stopPropagation()}
      onkeydown={(e) => e.stopPropagation()}
      role="dialog"
      aria-modal="true"
      tabindex="-1"
    >
      <!-- Draggable handle at top -->
      <div
        class="w-full flex justify-center py-3 cursor-grab active:cursor-grabbing flex-shrink-0"
        ontouchstart={handleTouchStart}
        ontouchmove={handleTouchMove}
        ontouchend={handleTouchEnd}
        onmousedown={handleMouseDown}
        role="button"
        tabindex="0"
        aria-label="Drag to close"
        onclick={close}
        onkeydown={(e) => (e.key === 'Enter' || e.key === ' ') && close()}
      >
        <div class="w-12 h-1.5 bg-gray-500 rounded-full"></div>
      </div>

      <!-- Content container -->
      <div class="flex-1 overflow-y-auto">
        {@render children?.()}
      </div>
    </div>
  </div>
{/if}
