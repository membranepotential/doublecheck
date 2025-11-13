<script lang="ts">
  import { slide } from 'svelte/transition';

  import type { Doc } from '$convex/_generated/dataModel.js';

  import ExplanationIcon from '$lib/assets/explanation.svg?raw';
  import ShareIcon from '$lib/assets/share.svg?raw';
  import SourcesIcon from '$lib/assets/sources.svg?raw';

  type ResultStatus = 'processing' | 'confirmed' | 'refuted' | 'conflicting';

  interface Props {
    statement: Doc<'statements'>;
    expanded?: boolean;
    onShareClick?: (statement: Doc<'statements'>) => void;
  }

  let {
    statement,
    expanded = $bindable(false),
    onShareClick,
  }: Props = $props();

  type ExpandState = 'closed' | 'explanation' | 'sources';
  let expandState = $state<ExpandState>('closed');

  const statusConfig = {
    processing: {
      label: 'Processing',
      badgeClass: 'font-afacad font-regular rounded-none p-2 h-8 text-gray-500',
      iconClass: '',
      backgroundShape: '',
    },
    confirmed: {
      label: 'Confirmed',
      badgeClass: 'bg-green-300/60 w-22',
      iconClass: '',
      backgroundShape: '',
    },
    refuted: {
      label: 'Refuted',
      badgeClass: 'bg-red-300 w-16',
      iconClass: '',
      backgroundShape: '',
    },
    conflicting: {
      label: 'Conflicting',
      badgeClass: 'bg-yellow-500/70 w-22',
      iconClass: '',
      backgroundShape: '',
    },
  };

  // Map database values to UI status with defensive checks
  const status = $derived<ResultStatus>(
    !statement?.check
      ? 'processing'
      : statement.check.factual === 'confirmed'
        ? 'confirmed'
        : statement.check.factual === 'refuted'
          ? 'refuted'
          : statement.check.factual === 'uncertain'
            ? 'conflicting'
            : 'processing',
  );

  const sources = $derived(statement?.check?.sources?.length ?? 0);
  const explanation = $derived(statement?.check?.conclusion ?? '');

  // Ensure config always has a fallback value
  const config = $derived(statusConfig[status] || statusConfig.processing);
  const canExpand = $derived(
    status !== 'processing' && explanation && explanation.length > 0,
  );
  const hasSources = $derived(sources > 0);

  // Function to extract domain from URL
  function getDomain(url: string): string {
    try {
      return new URL(url).hostname.replace('www.', '');
    } catch {
      return url;
    }
  }

  // Function to get badge styling based on corroboration
  function getCorroborationBadge(corroboration: string) {
    switch (corroboration) {
      case 'confirms':
        return {
          class: 'bg-green-300/60 text-black border border-green-600/30',
          label: 'Confirms',
        };
      case 'refutes':
        return {
          class: 'bg-red-300 text-black',
          label: 'Refutes',
        };
      case 'uncertain':
        return {
          class: 'text-yellow-500/70',
          label: 'Unclear',
        };
      default:
        return {
          class: 'text-gray-400',
          label: 'Unknown',
        };
    }
  }
</script>

<!-- Statement Card -->
<div class="bg-card-bg border-b border-stone-800">
  <!-- Main Content -->
  <div class="p-4">
    <!-- Status Indicator removed from top - moved to bottom -->
    <div class="flex items-center gap-3 mb-4">
      {#if status === 'processing'}
        <!-- Processing State -->
        <div
          class="flex items-center justify-center gap text-app-secondary text-md"
        >
          <div class="rounded-full text-app-primary">
            <!-- <svg
							width="20"
							class="animate-spin -mt-1"
							height="20"
							viewBox="0 0 20 20"
							fill="none"
							xmlns="http://www.w3.org/2000/svg"
						>
							<path
								d="M10 15.667C10.0884 15.667 10.1728 15.7021 10.2354 15.7646C10.2979 15.8272 10.333 15.9116 10.333 16V19C10.333 19.0884 10.2979 19.1728 10.2354 19.2354C10.1728 19.2979 10.0884 19.333 10 19.333C9.91159 19.333 9.82716 19.2979 9.76465 19.2354C9.70214 19.1728 9.66699 19.0884 9.66699 19V16C9.66699 15.9116 9.70214 15.8272 9.76465 15.7646C9.82716 15.7021 9.91159 15.667 10 15.667ZM5.7666 13.8965C5.8116 13.8954 5.85663 13.9033 5.89844 13.9199C5.94036 13.9367 5.97881 13.9622 6.01074 13.9941C6.04258 14.026 6.06821 14.0637 6.08496 14.1055C6.10173 14.1474 6.10951 14.1931 6.1084 14.2383C6.10723 14.2832 6.0968 14.3273 6.07812 14.3682C6.05934 14.4092 6.03244 14.4463 5.99902 14.4766L5.99707 14.4785L3.87695 16.5996C3.84604 16.6308 3.80904 16.6558 3.76855 16.6729C3.72796 16.6899 3.68367 16.699 3.63965 16.6992C3.59577 16.6994 3.55233 16.6904 3.51172 16.6738C3.47099 16.6572 3.4336 16.6325 3.40234 16.6016C3.3712 16.5706 3.34608 16.5336 3.3291 16.4932C3.31217 16.4527 3.30391 16.4091 3.30371 16.3652C3.30352 16.3214 3.31159 16.2779 3.32812 16.2373C3.34477 16.1966 3.36947 16.1592 3.40039 16.1279L5.50879 14.0195H5.51562L5.52832 14.0059C5.55862 13.9724 5.5957 13.9455 5.63672 13.9268C5.6776 13.9081 5.72167 13.8976 5.7666 13.8965ZM14.2383 13.8965C14.2832 13.8977 14.3273 13.9081 14.3682 13.9268C14.4092 13.9456 14.4462 13.9724 14.4766 14.0059L14.4785 14.0068L16.5996 16.1279C16.662 16.1904 16.6971 16.275 16.6973 16.3633C16.6973 16.4517 16.6622 16.5371 16.5996 16.5996C16.5371 16.6622 16.4517 16.6973 16.3633 16.6973C16.275 16.6971 16.1904 16.662 16.1279 16.5996L14.0068 14.4785V14.4775L14.0059 14.4766L13.9609 14.4268C13.9476 14.4086 13.9362 14.3888 13.9268 14.3682C13.9081 14.3273 13.8977 14.2832 13.8965 14.2383C13.8954 14.1931 13.9032 14.1474 13.9199 14.1055C13.9367 14.0636 13.9623 14.026 13.9941 13.9941C14.026 13.9623 14.0636 13.9367 14.1055 13.9199C14.1474 13.9032 14.1931 13.8954 14.2383 13.8965ZM1 9.66699H4C4.08841 9.66699 4.17284 9.70214 4.23535 9.76465C4.29786 9.82716 4.33301 9.91159 4.33301 10C4.33301 10.0884 4.29786 10.1728 4.23535 10.2354C4.17284 10.2979 4.08841 10.333 4 10.333H1C0.911594 10.333 0.827161 10.2979 0.764648 10.2354C0.702137 10.1728 0.666992 10.0884 0.666992 10C0.666992 9.91159 0.702136 9.82716 0.764648 9.76465C0.82716 9.70214 0.911595 9.66699 1 9.66699ZM16 9.66699H19C19.0884 9.66699 19.1728 9.70214 19.2354 9.76465C19.2979 9.82716 19.333 9.91159 19.333 10C19.333 10.0884 19.2979 10.1728 19.2354 10.2354C19.1728 10.2979 19.0884 10.333 19 10.333H16C15.9116 10.333 15.8272 10.2979 15.7646 10.2354C15.7021 10.1728 15.667 10.0884 15.667 10C15.667 9.91159 15.7021 9.82716 15.7646 9.76465C15.8272 9.70214 15.9116 9.66699 16 9.66699ZM3.63867 3.30176C3.70558 3.30177 3.77032 3.32185 3.8252 3.3584L3.87695 3.40039L5.99219 5.52148L5.99414 5.52344C6.0276 5.55376 6.05443 5.59078 6.07324 5.63184C6.09194 5.6727 6.10235 5.7168 6.10352 5.76172C6.10463 5.80686 6.09684 5.8526 6.08008 5.89453C6.06331 5.93636 6.03772 5.974 6.00586 6.00586C5.974 6.03772 5.93636 6.06331 5.89453 6.08008C5.8526 6.09684 5.80686 6.10463 5.76172 6.10352C5.7168 6.10235 5.6727 6.09194 5.63184 6.07324C5.59078 6.05443 5.55376 6.0276 5.52344 5.99414L5.52148 5.99316L3.40039 3.87695C3.33724 3.8138 3.30178 3.72798 3.30176 3.63867C3.30176 3.54933 3.33722 3.46356 3.40039 3.40039C3.46356 3.33722 3.54933 3.30176 3.63867 3.30176ZM10 0.666992C10.0884 0.666992 10.1728 0.702137 10.2354 0.764648C10.2979 0.827161 10.333 0.911594 10.333 1V4C10.333 4.08841 10.2979 4.17284 10.2354 4.23535C10.1728 4.29786 10.0884 4.33301 10 4.33301C9.91159 4.33301 9.82716 4.29786 9.76465 4.23535C9.70214 4.17284 9.66699 4.08841 9.66699 4V1C9.66699 0.911595 9.70214 0.82716 9.76465 0.764648C9.82716 0.702136 9.91159 0.666992 10 0.666992Z"
								fill="#878787"
								stroke="#878787"
								stroke-width="0.0833333"
							/>
						</svg> -->
          </div>
          <span class="font-regular animate-pulse font-afacad"
            >{config.label}</span
          >
        </div>
      {:else}
        <!-- Status Badge -->
        <div
          class="inline-flex items-center justify-center gap-2 rounded-none font-afacad text-black text-lg font-semibold h-6 {config.badgeClass}"
        >
          {#if status === 'confirmed'}
            <!-- <svg class="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
							<path
								fill-rule="evenodd"
								d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
								clip-rule="evenodd"
							/>
						</svg> -->
          {:else if status === 'refuted'}
            <!-- <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
							<path
								fill-rule="evenodd"
								d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
								clip-rule="evenodd"
							/>
						</svg> -->
          {:else if status === 'conflicting'}
            <!-- <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
							<path
								fill-rule="evenodd"
								d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
								clip-rule="evenodd"
							/>
						</svg> -->
          {:else}
            <div
              style="width: 26px; height: 26px; transform-origin: 13px 13px;"
              class="flex items-center justify-center"
            >
              <!-- <svg
								width="26"
								height="26"
								viewBox="0 0 26 26"
								fill="none"
								class=" animate-spin"
								xmlns="http://www.w3.org/2000/svg"
							>
								<path
									d="M12 17.667C12.0884 17.667 12.1728 17.7021 12.2354 17.7646C12.2979 17.8272 12.333 17.9116 12.333 18V21C12.333 21.0884 12.2979 21.1728 12.2354 21.2354C12.1728 21.2979 12.0884 21.333 12 21.333C11.9116 21.333 11.8272 21.2979 11.7646 21.2354C11.7021 21.1728 11.667 21.0884 11.667 21V18C11.667 17.9116 11.7021 17.8272 11.7646 17.7646C11.8272 17.7021 11.9116 17.667 12 17.667ZM7.7666 15.8965C7.81159 15.8954 7.85663 15.9033 7.89844 15.9199C7.94036 15.9367 7.97881 15.9622 8.01074 15.9941C8.04258 16.026 8.06821 16.0637 8.08496 16.1055C8.10173 16.1474 8.10951 16.1931 8.1084 16.2383C8.10723 16.2832 8.0968 16.3273 8.07812 16.3682C8.05934 16.4092 8.03244 16.4463 7.99902 16.4766L7.99707 16.4785L5.87695 18.5996C5.84604 18.6308 5.80904 18.6558 5.76855 18.6729C5.72796 18.6899 5.68367 18.699 5.63965 18.6992C5.59577 18.6994 5.55233 18.6904 5.51172 18.6738C5.47099 18.6572 5.4336 18.6325 5.40234 18.6016C5.3712 18.5706 5.34608 18.5336 5.3291 18.4932C5.31217 18.4527 5.30391 18.4091 5.30371 18.3652C5.30352 18.3214 5.31159 18.2779 5.32812 18.2373C5.34477 18.1966 5.36947 18.1592 5.40039 18.1279L7.50879 16.0195H7.51562L7.52832 16.0059C7.55862 15.9724 7.5957 15.9455 7.63672 15.9268C7.6776 15.9081 7.72167 15.8976 7.7666 15.8965ZM16.2383 15.8965C16.2832 15.8977 16.3273 15.9081 16.3682 15.9268C16.4092 15.9456 16.4462 15.9724 16.4766 16.0059L16.4785 16.0068L18.5996 18.1279C18.662 18.1904 18.6971 18.275 18.6973 18.3633C18.6973 18.4517 18.6622 18.5371 18.5996 18.5996C18.5371 18.6622 18.4517 18.6973 18.3633 18.6973C18.275 18.6971 18.1904 18.662 18.1279 18.5996L16.0068 16.4785V16.4775L16.0059 16.4766L15.9609 16.4268C15.9476 16.4086 15.9362 16.3888 15.9268 16.3682C15.9081 16.3273 15.8977 16.2832 15.8965 16.2383C15.8954 16.1931 15.9032 16.1474 15.9199 16.1055C15.9367 16.0636 15.9623 16.026 15.9941 15.9941C16.026 15.9623 16.0636 15.9367 16.1055 15.9199C16.1474 15.9032 16.1931 15.8954 16.2383 15.8965ZM3 11.667H6C6.08841 11.667 6.17284 11.7021 6.23535 11.7646C6.29786 11.8272 6.33301 11.9116 6.33301 12C6.33301 12.0884 6.29786 12.1728 6.23535 12.2354C6.17284 12.2979 6.08841 12.333 6 12.333H3C2.91159 12.333 2.82716 12.2979 2.76465 12.2354C2.70214 12.1728 2.66699 12.0884 2.66699 12C2.66699 11.9116 2.70214 11.8272 2.76465 11.7646C2.82716 11.7021 2.91159 11.667 3 11.667ZM18 11.667H21C21.0884 11.667 21.1728 11.7021 21.2354 11.7646C21.2979 11.8272 21.333 11.9116 21.333 12C21.333 12.0884 21.2979 12.1728 21.2354 12.2354C21.1728 12.2979 21.0884 12.333 21 12.333H18C17.9116 12.333 17.8272 12.2979 17.7646 12.2354C17.7021 12.1728 17.667 12.0884 17.667 12C17.667 11.9116 17.7021 11.8272 17.7646 11.7646C17.8272 11.7021 17.9116 11.667 18 11.667ZM5.63867 5.30176C5.70558 5.30177 5.77032 5.32185 5.8252 5.3584L5.87695 5.40039L7.99219 7.52148L7.99414 7.52344C8.0276 7.55376 8.05443 7.59078 8.07324 7.63184C8.09194 7.6727 8.10235 7.7168 8.10352 7.76172C8.10463 7.80686 8.09684 7.8526 8.08008 7.89453C8.06331 7.93636 8.03772 7.974 8.00586 8.00586C7.974 8.03772 7.93636 8.06331 7.89453 8.08008C7.8526 8.09684 7.80686 8.10463 7.76172 8.10352C7.7168 8.10235 7.6727 8.09194 7.63184 8.07324C7.59078 8.05443 7.55376 8.0276 7.52344 7.99414L7.52148 7.99316L5.40039 5.87695C5.33724 5.8138 5.30178 5.72798 5.30176 5.63867C5.30176 5.54933 5.33722 5.46356 5.40039 5.40039C5.46356 5.33722 5.54933 5.30176 5.63867 5.30176ZM12 2.66699C12.0884 2.66699 12.1728 2.70214 12.2354 2.76465C12.2979 2.82716 12.333 2.91159 12.333 3V6C12.333 6.08841 12.2979 6.17284 12.2354 6.23535C12.1728 6.29786 12.0884 6.33301 12 6.33301C11.9116 6.33301 11.8272 6.29786 11.7646 6.23535C11.7021 6.17284 11.667 6.08841 11.667 6V3C11.667 2.91159 11.7021 2.82716 11.7646 2.76465C11.8272 2.70214 11.9116 2.66699 12 2.66699Z"
									fill="#878787"
									stroke="#878787"
									stroke-width="0.0833333"
								/>
							</svg> -->
            </div>
          {/if}
          {config.label}
        </div>
      {/if}
    </div>

    <!-- Statement Text -->
    <div class="flex justify-between">
      <div>
        <p class="text-stone-300 font-geist-mono text-xl font-regular">
          "{statement?.claim ?? 'Loading...'}"
        </p>
      </div>
      <!-- Expand Button -->
      <!-- {#if canExpand}
				<button
					class="p-2 -mt-8 rounded-lg hover:bg-surface transition-colors"
					onclick={() => (expanded = !expanded)}
					aria-label={expanded ? 'Collapse details' : 'Expand details'}
				>
					<svg
						width="20"
						height="20"
						viewBox="0 0 18 18"
						fill="none"
						xmlns="http://www.w3.org/2000/svg"
						class={expanded ? 'rotate-180' : ''}
					>
						<path
							d="M9.00049 12.896C8.93204 12.896 8.86352 12.8831 8.80029 12.8569C8.73712 12.8307 8.67968 12.792 8.63135 12.7436L3.00635 7.11862C2.93361 7.04579 2.88384 6.95298 2.86377 6.85202C2.84374 6.75108 2.85467 6.64631 2.89404 6.55124C2.93343 6.4561 2.99987 6.37411 3.08545 6.31686C3.17109 6.25962 3.27248 6.22899 3.37549 6.22897L14.6255 6.22897C14.7284 6.22897 14.829 6.25974 14.9146 6.31686C15.0002 6.37404 15.0675 6.45514 15.1069 6.55026C15.1464 6.64548 15.1564 6.75093 15.1362 6.85202C15.1161 6.953 15.0665 7.04585 14.9937 7.11862L9.36865 12.7436C9.3203 12.792 9.26291 12.8307 9.19971 12.8569C9.13662 12.8831 9.06878 12.8959 9.00049 12.896Z"
							fill="#878787"
							stroke="#878787"
							stroke-width="0.0833333"
						/>
					</svg>
				</button>
			{/if} -->
      <!-- Expanded Content -->
    </div>

    <!-- Expanded Content based on state -->
    {#if expandState === 'explanation'}
      <div transition:slide={{ duration: 300, axis: 'y' }} class="mt-4">
        <div class="bg-stone-900/30 rounded-lg p-4 border border-stone-800/50">
          <p
            class="font-afacad text-base font-light leading-relaxed text-gray-300"
          >
            {explanation}
          </p>
        </div>
      </div>
    {/if}

    {#if expandState === 'sources' && statement?.check?.sources}
      <div transition:slide={{ duration: 300, axis: 'y' }} class="mt-4">
        <div class="space-y-3">
          {#each statement.check.sources as source (source.url)}
            <div
              class="bg-stone-900/30 rounded-lg p-4 border border-stone-800/50 hover:bg-stone-900/50 transition-colors"
            >
              <div class="flex items-start justify-between gap-3 mb-2">
                <div class="flex items-center gap-2 flex-1 min-w-0">
                  <div class="flex items-center gap-1">
                    <a
                      href={source.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      class="text-stone-400 font-afacad text-sm font-medium hover:text-blue-400 transition-colors flex"
                    >
                      {getDomain(source.url)}

                      <span class="flex items-center ml-1">
                        <svg
                          width="12"
                          height="12"
                          viewBox="0 0 12 12"
                          fill="none"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          <path
                            d="M9 3L3 9M9 3H5.5M9 3V6.5"
                            stroke="currentColor"
                            stroke-width="1.5"
                            stroke-linecap="round"
                            stroke-linejoin="round"
                          />
                        </svg>
                      </span>
                    </a>
                  </div>
                  <span
                    class="px-1 text-xs font-afacad font-medium {getCorroborationBadge(
                      source.corroboration,
                    ).class}"
                  >
                    {getCorroborationBadge(source.corroboration).label}
                  </span>
                </div>
              </div>
              <p class="text-stone-300 font-afacad text-sm leading-relaxed">
                {source.summary}
              </p>
            </div>
          {/each}
        </div>
      </div>
    {/if}
    <!-- Status Badge and Actions -->
    <div class="flex items-center justify-start mt-2 gap-3 mb-4">
      <div class="flex items-center gap-3">
        {#if canExpand}
          <button
            class="flex items-center gap-1.5 cursor-pointer text-gray-500 text-md hover:text-gray-400 transition-colors {expandState ===
            'explanation'
              ? 'text-gray-300'
              : ''}"
            onclick={() =>
              (expandState =
                expandState === 'explanation' ? 'closed' : 'explanation')}
          >
            {@html ExplanationIcon}
            <span class="font-afacad text-md font-regular">
              {expandState === 'explanation' ? 'Hide' : 'Show'} explanation
            </span>
          </button>
        {/if}

        {#if hasSources}
          <button
            class="flex items-center gap-1.5 text-gray-500 text-md cursor-pointer hover:text-gray-400 transition-colors {expandState ===
            'sources'
              ? 'text-gray-300'
              : ''}"
            onclick={() =>
              (expandState = expandState === 'sources' ? 'closed' : 'sources')}
          >
            {@html SourcesIcon}
            <span class="font-afacad text-md font-regular">
              {expandState === 'sources' ? 'Hide' : 'Show'} sources ({sources})
            </span>
          </button>
        {/if}

        <!-- Share Button -->
        <button
          class="flex items-center gap-1.5 text-gray-500 hover:text-gray-400 transition-colors cursor-pointer"
          onclick={() => onShareClick?.(statement)}
        >
          {@html ShareIcon}
          <span class="text-md font-afacad font-regular">
            <a href="/fact/{statement._id}">Share</a>
          </span>
        </button>
      </div>
    </div>
  </div>
</div>
