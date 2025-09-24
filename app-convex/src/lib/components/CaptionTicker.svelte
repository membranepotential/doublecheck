<script lang="ts">
	import { useQuery } from 'convex-svelte';
	import { untrack } from 'svelte';
	import { api } from '../../convex/_generated/api.js';
	import type { Id } from '../../convex/_generated/dataModel.js';

	interface Props {
		sessionId: Id<'sessions'>;
		baseSpeed?: number; // Base speed in pixels per second
		class_?: string; // Classes for caption styling
	}

	interface ActiveCaption {
		id: string;
		text: string;
		startTime: number;
		width: number;
		position: number;
		duration: number;
	}

	let { sessionId, baseSpeed = 60, class_ = 'text-sm text-app-primary' }: Props = $props();

	// Global ticker speed that adjusts continuously
	let currentTickerSpeed = $state(0);

	// Speed adjustment parameters
	const SPEED_ADJUSTMENT_RATE = 0.01; // How quickly speed adjusts per frame

	const captionsQuery = useQuery(api.caption.recent, { session: sessionId });
	const incomingCaptions = $derived(!captionsQuery.isLoading ? captionsQuery.data : []);

	let activeCaptions = $state<ActiveCaption[]>([]);
	let processedCaptionIds = $state(new Set<string>());
	let tickerWidth = $state(0);
	let tickerElement: HTMLDivElement;
	let measurementElement: HTMLSpanElement | null = null;

	// Initialize DOM element for text measurement
	$effect(() => {
		if (!measurementElement) {
			measurementElement = document.createElement('span');

			// Apply same styling as caption text
			measurementElement.className = 'absolute whitespace-nowrap ' + class_;
			measurementElement.style.visibility = 'hidden';
			measurementElement.style.position = 'absolute';
			measurementElement.style.left = '-9999px';
			measurementElement.style.top = '-9999px';

			// Add to document to get accurate measurements
			document.body.appendChild(measurementElement);
		}

		return () => {
			if (measurementElement && document.body.contains(measurementElement)) {
				document.body.removeChild(measurementElement);
			}
		};
	});

	// Function to measure text width accurately using DOM
	function measureTextWidth(text: string): number {
		if (!measurementElement) return text.length * 8; // Fallback to approximation

		measurementElement.textContent = text;
		return measurementElement.getBoundingClientRect().width;
	}

	// Update ticker width when element is available
	$effect(() => {
		if (tickerElement) {
			const updateWidth = () => {
				tickerWidth = tickerElement.offsetWidth;
			};
			updateWidth();
			window.addEventListener('resize', updateWidth);
			return () => window.removeEventListener('resize', updateWidth);
		}
	});

	// Process new captions
	$effect(() => {
		if (!incomingCaptions || tickerWidth === 0) return;

		untrack(() => {
			const finalCaptions = incomingCaptions.filter((caption) => caption.final);

			for (const caption of finalCaptions) {
				const captionId = `${caption.session}-${caption.id}`;

				if (!processedCaptionIds.has(captionId) && caption.text.trim()) {
					// Measure text width accurately
					const textWidth = measureTextWidth(caption.text);
					console.log(`Measured width for "${caption.text}": ${textWidth}px`);

					// Calculate duration in seconds
					const durationSeconds = caption.end - caption.start;

					// Set initial speed from first caption
					if (currentTickerSpeed === 0 && durationSeconds > 0 && tickerWidth > 0) {
						currentTickerSpeed = (tickerWidth + textWidth) / durationSeconds;
						console.log(`Set initial speed from first caption: ${currentTickerSpeed}px/s`);
					}

					// Find rightmost position of existing captions
					const rightmostPosition = activeCaptions.reduce(
						(max, cap) => Math.max(max, cap.position + cap.width),
						0
					);

					// Start new caption at right edge or after the rightmost caption
					const startPosition = Math.max(tickerWidth, rightmostPosition + 8);

					activeCaptions.push({
						id: captionId,
						text: caption.text,
						startTime: Date.now(),
						width: textWidth,
						position: startPosition,
						duration: durationSeconds
					});

					processedCaptionIds.add(captionId);
				}
			}
		});
	});

	// Animation loop
	$effect(() => {
		if (activeCaptions.length === 0) return;

		let animationId: number;
		let lastTime = Date.now();

		const animate = () => {
			const currentTime = Date.now();
			const deltaTime = (currentTime - lastTime) / 1000;
			lastTime = currentTime;

			if (activeCaptions.length > 0 && tickerWidth > 0) {
				// Calculate weighted average of ideal speeds from recent captions
				const totalWeight = activeCaptions.reduce((sum, caption) => sum + caption.width, 0);
				const idealSpeed = activeCaptions.reduce((sum, caption) => {
					const captionIdealSpeed =
						caption.duration > 0 ? (tickerWidth + caption.width) / caption.duration : baseSpeed;
					const weight = caption.width / totalWeight;
					return sum + captionIdealSpeed * weight;
				}, 0);

				// Continuously adjust current speed towards ideal speed
				const speedDiff = idealSpeed - currentTickerSpeed;
				currentTickerSpeed += speedDiff * SPEED_ADJUSTMENT_RATE;
			}

			// Update positions using the consistent global speed
			activeCaptions = activeCaptions.map((caption) => ({
				...caption,
				position: caption.position - currentTickerSpeed * deltaTime
			}));

			// Remove captions that have completely moved off screen
			activeCaptions = activeCaptions.filter((caption) => caption.position + caption.width > -50);

			if (activeCaptions.length > 0) {
				animationId = requestAnimationFrame(animate);
			}
		};

		animationId = requestAnimationFrame(animate);

		return () => {
			if (animationId) {
				cancelAnimationFrame(animationId);
			}
		};
	});
</script>

<div
	bind:this={tickerElement}
	class="w-full h-8 bg-card-bg/30 backdrop-blur border-b border-gray-700 overflow-hidden relative"
>
	{#each activeCaptions as caption (caption.id)}
		<div
			class={'absolute top-0 h-full flex items-center whitespace-nowrap ' + class_}
			style="transform: translateX({caption.position}px);"
		>
			{caption.text}
		</div>
	{/each}
</div>
