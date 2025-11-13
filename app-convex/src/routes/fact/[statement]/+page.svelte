<script lang="ts">
  import { page } from '$app/state';
  import { useQuery } from 'convex-svelte';

  import { api } from '$convex/_generated/api';

  import { type PageProps } from './$types';

  let { data }: PageProps = $props();

  if (!page.params.statement) {
    throw new Error('Statement parameter is missing in the URL.');
  }

  const statementQuery = useQuery(
    api.statement.get,
    { statement: page.params.statement },
    { initialData: data.statement },
  );

  type ResultStatus = 'processing' | 'confirmed' | 'refuted' | 'conflicting';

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

  const statement = $derived(statementQuery.data);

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

  function copyShareLink() {
    const url = window.location.href;
    navigator.clipboard.writeText(url);
  }
</script>

<div class="min-h-screen bg-app-bg text-stone-300">
  <div class="max-w-4xl mx-auto px-4 py-8">
    <!-- Statement Card -->
    <div class="bg-card-bg border border-stone-800 rounded-lg">
      <!-- Main Content -->
      <div class="p-6">
        <!-- Status Indicator -->
        <div class="flex items-center gap-3 mb-6">
          {#if status === 'processing'}
            <!-- Processing State -->
            <div
              class="flex items-center justify-center gap text-app-secondary text-md"
            >
              <div class="rounded-full text-app-primary"></div>
              <span class="font-regular animate-pulse font-afacad"
                >{config.label}</span
              >
            </div>
          {:else}
            <!-- Status Badge -->
            <div
              class="inline-flex items-center justify-center gap-2 rounded-none font-afacad text-black text-lg font-semibold h-6 {config.badgeClass}"
            >
              {config.label}
            </div>
          {/if}
        </div>

        <!-- Statement Text -->
        <div class="mb-6">
          <p class="text-stone-300 font-geist-mono text-2xl font-regular">
            "{statement?.claim ?? 'Loading...'}"
          </p>
        </div>

        <!-- Topic -->
        {#if statement?.topic}
          <div class="mb-6">
            <span class="text-stone-500 font-afacad text-sm">Topic:</span>
            <span class="text-stone-400 font-afacad text-sm ml-2"
              >{statement.topic}</span
            >
          </div>
        {/if}

        <!-- Summary/Explanation Section -->
        {#if canExpand}
          <div class="mb-6">
            <h3 class="text-stone-400 font-afacad text-sm font-medium mb-3">
              Summary
            </h3>
            <div
              class="bg-stone-900/30 rounded-lg p-4 border border-stone-800/50"
            >
              <p
                class="font-afacad text-base font-light leading-relaxed text-gray-300"
              >
                {explanation}
              </p>
            </div>
          </div>
        {/if}

        <!-- Sources Section -->
        {#if hasSources && statement?.check?.sources}
          <div class="mb-6">
            <h3 class="text-stone-400 font-afacad text-sm font-medium mb-3">
              Sources ({sources})
            </h3>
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

        <!-- Share Button -->
        <div class="flex items-center justify-start gap-3">
          <button
            class="flex items-center gap-1.5 text-gray-500 hover:text-gray-400 transition-colors cursor-pointer"
            onclick={copyShareLink}
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 18 18"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M10.762 1.87732C10.8356 1.89199 10.9032 1.92877 10.9563 1.98181L16.5813 7.60681V7.60583C16.6525 7.67712 16.6926 7.77461 16.6926 7.87537C16.6925 7.97599 16.6524 8.07272 16.5813 8.14392L10.9563 13.7689C10.9032 13.8219 10.8355 13.8578 10.762 13.8724C10.6883 13.8871 10.6116 13.8797 10.5422 13.851C10.4728 13.8222 10.4131 13.7737 10.3713 13.7113C10.3296 13.649 10.308 13.5754 10.3079 13.5004V10.5121L10.2639 10.514C6.09886 10.6884 3.24541 13.3879 2.45142 14.2347C2.35622 14.3364 2.23166 14.4055 2.09497 14.432C1.9584 14.4585 1.81688 14.4417 1.69067 14.3832C1.56446 14.3246 1.45979 14.2273 1.39185 14.1058C1.32398 13.9844 1.2957 13.8446 1.31177 13.7064V13.7054C1.57549 11.4098 2.86016 9.36101 4.55786 7.85388C6.25604 6.34642 8.36446 5.38464 10.2688 5.25916L10.3079 5.25623V2.25037C10.3079 2.17539 10.3297 2.1018 10.3713 2.03943C10.4131 1.97697 10.4728 1.92755 10.5422 1.8988C10.6116 1.87012 10.6883 1.86269 10.762 1.87732ZM11.0676 5.62537C11.0675 5.72607 11.0275 5.82271 10.9563 5.89392C10.885 5.96512 10.7885 6.00521 10.6877 6.00525C8.93818 6.00525 6.90247 6.8499 5.23755 8.26013C3.55513 9.69061 2.46157 11.4881 2.12915 13.3666L2.10669 13.4945L2.19946 13.4027C3.0539 12.5633 4.01652 11.8409 5.06079 11.2543C6.85199 10.2523 8.74567 9.74451 10.6877 9.74451C10.7884 9.74455 10.8851 9.78471 10.9563 9.85583C11.0276 9.92714 11.0676 10.0245 11.0676 10.1254V12.5824L15.7747 7.87537L15.7454 7.84509L11.1389 3.23962L11.0676 3.16833V5.62537Z"
                fill="currentColor"
              />
            </svg>
            <span class="text-md font-afacad font-regular">Share</span>
          </button>
        </div>
      </div>
    </div>
  </div>
</div>
