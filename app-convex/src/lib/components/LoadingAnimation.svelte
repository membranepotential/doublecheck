<script lang="ts">
  import { onMount, onDestroy } from 'svelte';

  const loadingMessages = [
    'Listening in...',
    'Taking notes..',
    'Researching...',
    'Dissecting topics...',
    'Reading research papers...',
    'Catching up...',
    'Taking a deep dive...',
    'Investigating...',
    'Prioritizing...',
    'Learning something new...',
    'Delegating to agents...',
    'Comparing candidates...',
    'Double-checking...',
  ];

  let currentMessage = $state(loadingMessages[0]);
  let intervalId: NodeJS.Timeout;
  let messageIndex = 0;

  function shuffleArray<T>(array: T[]): T[] {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  }

  let shuffledMessages = shuffleArray(loadingMessages);

  function updateMessage() {
    messageIndex = (messageIndex + 1) % shuffledMessages.length;
    if (messageIndex === 0) {
      // Reshuffle when we've gone through all messages
      shuffledMessages = shuffleArray(loadingMessages);
    }
    currentMessage = shuffledMessages[messageIndex];
  }

  onMount(() => {
    // Update message every 3 seconds
    intervalId = setInterval(updateMessage, 3000);
  });

  onDestroy(() => {
    if (intervalId) {
      clearInterval(intervalId);
    }
  });
</script>

<div class="flex items-center justify-center text-center h-32">
  <div class="loading-message">
    {currentMessage}
  </div>
</div>

<style>
  .loading-message {
    color: #848484;
    font-family: 'Afacad';
    font-size: 1.25rem;
    line-height: 1.5;
    opacity: 0.8;
    animation: smooth-fade 3s infinite;
    transform-origin: center;
  }

  @keyframes smooth-fade {
    0% {
      opacity: 0;
      transform: translateY(20px) scale(0.95);
    }
    15% {
      opacity: 0.8;
      transform: translateY(0) scale(1);
    }
    85% {
      opacity: 0.8;
      transform: translateY(0) scale(1);
    }
    100% {
      opacity: 0;
      transform: translateY(-20px) scale(0.95);
    }
  }
</style>
