<script lang="ts">
  import { onMount, onDestroy } from 'svelte';

  // Extended content samples for the animation (800-1200+ characters)
  const contentSamples = [
    `The Federal Trade Commission was established in 1914 under the Clayton Act to regulate interstate commerce and ensure fair competition in the marketplace. The agency was granted broad powers to investigate and prevent unfair business practices, including monopolistic behaviors and deceptive advertising claims. However, critics argue that the FTC has been ineffective in preventing tech monopolies from emerging in the 21st century. Studies show that market concentration has increased significantly since the 1980s, with the top four firms controlling over 60% of market share in many industries. The agency's budget has remained relatively flat while corporate mergers have increased exponentially. Recent antitrust cases against major tech companies have had mixed results, with some settlements being criticized as insufficient deterrents. Consumer advocacy groups claim that prices have risen due to reduced competition, while industry representatives argue that innovation and efficiency gains benefit consumers through better products and services. The Federal Trade Commission was established in 1914 under the Clayton Act to regulate interstate commerce and ensure fair competition in the marketplace. The agency was granted broad powers to investigate and prevent unfair business practices, including monopolistic behaviors and deceptive advertising claims. However, critics argue that the FTC has been ineffective in preventing tech monopolies from emerging in the 21st century. Studies show that market concentration has increased significantly since the 1980s, with the top four firms controlling over 60% of market share in many industries. The agency's budget has remained relatively flat while corporate mergers have increased exponentially. Recent antitrust cases against major tech companies have had mixed results, with some settlements being criticized as insufficient deterrents. `,
  ];

  // Enhanced component state for sentence-level effects
  let currentText = $state('');
  let currentIndex = $state(0);
  let charIndex = $state(0);
  let showCursor = $state(true);
  let isTyping = $state(false);
  let fadeOut = $state(false);

  // Enhanced state for real-time sentence-level effects
  let sentences = $state<string[]>([]);
  let sentenceEffects = $state<{
    [sentenceIndex: number]: {
      type: 'strikethrough' | 'underline';
      animating: boolean;
      completed: boolean;
    };
  }>({});
  let completedSentences = $state(0);

  let typeInterval: number | null = null;
  let cursorInterval: number | null = null;
  let fadeTimeout: number | null = null;
  let nextCycleTimeout: number | null = null;

  function splitIntoSentences(text: string): string[] {
    // Enhanced sentence splitting that handles abbreviations and edge cases
    return text
      .split(/(?<=[.!?])\s+/)
      .filter((sentence) => sentence.trim().length > 0)
      .map((sentence) => sentence.trim());
  }

  function startTyping() {
    isTyping = true;
    fadeOut = false;
    sentenceEffects = {};
    completedSentences = 0;
    charIndex = 0;
    currentText = '';

    const targetText = contentSamples[currentIndex];
    sentences = splitIntoSentences(targetText);

    typeInterval = window.setInterval(
      () => {
        if (charIndex < targetText.length) {
          currentText += targetText[charIndex];
          charIndex++;

          // Check if we just completed a sentence
          checkSentenceCompletion(targetText);

          // Also check for delayed effects periodically (every ~10 characters)
          if (charIndex % 5 === 0) {
            checkForDelayedEffects();
          }
        } else {
          // Typing complete
          isTyping = false;
          if (typeInterval) {
            clearInterval(typeInterval);
            typeInterval = null;
          }

          // Hold the text for reading
          fadeTimeout = window.setTimeout(() => {
            fadeOut = true;

            // Start next cycle after fade
            nextCycleTimeout = window.setTimeout(() => {
              currentIndex = (currentIndex + 1) % contentSamples.length;
              startTyping();
            }, 2000); // 1 second fade duration
          }, 4000); // Hold for 4 seconds (longer for more text)
        }
      },
      Math.random() * 10 + 10,
    ); // Random speed between 40-70ms
  }

  function calculateLinePosition(
    charPosition: number,
    charsPerLine: number,
  ): number {
    return Math.floor(charPosition / charsPerLine);
  }

  function calculateLinesSeparation(
    pos1: number,
    pos2: number,
    charsPerLine: number,
  ): number {
    const line1 = calculateLinePosition(pos1, charsPerLine);
    const line2 = calculateLinePosition(pos2, charsPerLine);
    return Math.abs(line2 - line1);
  }

  function checkSentenceCompletion(targetText: string) {
    // Count how many complete sentences we have typed
    const typedSentences = splitIntoSentences(currentText);

    if (typedSentences.length > completedSentences) {
      completedSentences = typedSentences.length;
    }

    // Check for delayed effects based on spatial positioning
    checkForDelayedEffects();
  }

  function checkForDelayedEffects() {
    // Only apply effects while still typing
    if (!isTyping) return;

    // Calculate container dimensions and text metrics
    const containerWidth = 446 - 32; // 446px width - 32px padding = 414px
    const averageCharWidth = 4; // Approximate character width for monospace
    const charsPerLine = Math.floor(containerWidth / averageCharWidth); // ~51 chars per line

    // Calculate current cursor position in lines
    const currentLines = Math.ceil(currentText.length / charsPerLine);

    // Only start applying effects when we have enough content (3+ lines)
    if (currentLines >= 3) {
      applyEffectsToEligibleSentences(charsPerLine);
    }
  }

  function applyEffectsToEligibleSentences(charsPerLine: number) {
    const typedSentences = splitIntoSentences(currentText);

    typedSentences.forEach((sentence, sentenceIndex) => {
      // Skip sentences that already have effects
      if (sentenceEffects[sentenceIndex]) return;

      // Calculate sentence position in the text
      const sentenceStart = currentText.indexOf(sentence);
      const sentenceEnd = sentenceStart + sentence.length;

      // Calculate line positions
      const sentenceLine = calculateLinePosition(sentenceEnd, charsPerLine);
      const cursorLine = calculateLinePosition(
        currentText.length,
        charsPerLine,
      );
      const linesSeparation = cursorLine - sentenceLine;

      // Apply effect only if there are at least 2 lines of separation
      if (linesSeparation >= 1) {
        // Very low probability for sparse effects as requested
        if (Math.random() < 0.05) {
          // 5% chance for minimal effects
          const effectType =
            Math.random() > 0.5 ? 'strikethrough' : 'underline';

          sentenceEffects[sentenceIndex] = {
            type: effectType,
            animating: true,
            completed: false,
          };

          // Complete the animation after a delay
          setTimeout(() => {
            if (sentenceEffects[sentenceIndex]) {
              sentenceEffects[sentenceIndex].animating = false;
              sentenceEffects[sentenceIndex].completed = true;
            }
          }, 200); // Animation duration
        }
      }
    });
  }

  function renderTextWithLiveEffects() {
    if (sentences.length === 0) return currentText;

    // Reconstruct text with sentence-level effects
    const typedSentences = splitIntoSentences(currentText);
    let result = '';

    typedSentences.forEach((sentence, index) => {
      const effect = sentenceEffects[index];

      if (effect) {
        const animClass = effect.animating
          ? effect.type === 'strikethrough'
            ? 'strikethrough-animating'
            : 'underline-animating'
          : effect.type === 'strikethrough'
            ? 'strikethrough-completed'
            : 'underline-completed';

        result += `<span class="${animClass}">${sentence}</span>`;
      } else {
        result += sentence;
      }

      // Add space if not the last sentence and if there's more content
      if (index < typedSentences.length - 1) {
        result += ' ';
      }
    });

    return result;
  }

  function startCursorBlink() {
    cursorInterval = window.setInterval(() => {
      showCursor = !showCursor;
    }, 500);
  }

  function cleanup() {
    if (typeInterval) {
      clearInterval(typeInterval);
      typeInterval = null;
    }
    if (cursorInterval) {
      clearInterval(cursorInterval);
      cursorInterval = null;
    }
    if (fadeTimeout) {
      clearTimeout(fadeTimeout);
      fadeTimeout = null;
    }
    if (nextCycleTimeout) {
      clearTimeout(nextCycleTimeout);
      nextCycleTimeout = null;
    }
  }

  onMount(() => {
    startCursorBlink();
    startTyping();
  });

  onDestroy(() => {
    cleanup();
  });
</script>

<div
  class="bg-[#070707] flex justify-start items-start border border-[#2a2a2a] h-[36vw] w-[36vw] min-w-[360px] max-w-[640px] max-h-[640px] leading-10 line-height-lg rounded-[10px] shrink-0 p-4 -top--10 overflow-hidden relative transition-opacity leading-lg duration-1000 absolute top-0"
  class:opacity-30={fadeOut}
>
  <div
    class="text-gray-600 text-[18px] leading-[1] font-light -translate-10 translate-x-5 margin-top-[-80px] rotate-[-0.8deg] leading-[30px] font-mono origin-top margin-top-[-10px] scale-220"
    style="font-family: 'Outfit', monospace;"
  >
    {@html renderTextWithLiveEffects()}
    {#if showCursor && isTyping}
      <span class="animate-pulse text-white">|</span>
    {/if}
  </div>
</div>

<style>
  /* Animated strikethrough effects */
  @keyframes strikethrough-draw {
    from {
      width: 0;
    }
    to {
      width: 100%;
    }
  }

  :global(.strikethrough-animating) {
    position: relative;
    transition: all 1000ms ease;
  }

  :global(.strikethrough-animating::after) {
    content: '';
    position: absolute;
    top: 50%;
    left: 0;
    height: 2px;
    background-color: #ff6e6e;
    width: 0;
    animation: strikethrough-draw s ease-out forwards;
    box-shadow: 0 0 4px rgba(255, 110, 110, 0.5);
    transition: all 1000ms ease;
  }

  :global(.strikethrough-completed) {
    position: relative;
    color: rgba(255, 255, 255, 0.9);
    transition: all 800ms;
  }

  :global(.strikethrough-completed::after) {
    content: '';
    position: absolute;
    top: 10px;
    left: 0;
    height: 3px;
    background-color: #ff6e6e;
    width: 100%;
    opacity: 0.9;
    transition: all 1000ms ease;
    box-shadow: 0 0 4px rgba(255, 110, 110, 0.5);
  }

  /* Animated underline effects */
  @keyframes underline-draw {
    from {
      transform: scaleX(0);
    }
    to {
      transform: scaleX(1);
    }
  }

  @keyframes underline-glow {
    0%,
    100% {
      box-shadow: 0 0 4px rgba(43, 191, 127, 0.5);
    }
    50% {
      box-shadow: 0 0 8px rgba(43, 191, 127, 0.8);
    }
  }

  :global(.underline-animating) {
    position: relative;
    transition: all 1000ms ease;
  }

  :global(.underline-animating::after) {
    content: '';
    position: absolute;
    bottom: 0;
    left: 0;
    width: 100%;
    height: 2px;
    background-color: #2bbf7f;
    transform: scaleX(0);
    transform-origin: left;
    transition: all 1000ms ease;
    animation:
      underline-draw 2s ease-out forwards,
      underline-glow 1s ease-outs;
  }

  :global(.underline-completed) {
    position: relative;
    transition: all 400ms;
  }

  :global(.underline-completed::after) {
    content: '';
    position: absolute;
    bottom: 0;
    left: 0;
    width: 100%;
    height: 2px;
    background-color: #2bbf7f;
    box-shadow: 0 0 4px rgba(43, 191, 127, 0.5);
    transition: all 1000ms ease;
  }
</style>
