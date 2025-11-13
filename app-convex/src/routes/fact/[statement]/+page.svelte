<script lang="ts">
  import { useQuery } from 'convex-svelte';

  import { api } from '$convex/_generated/api';

  import ShareButton from '$lib/components/ShareButton.svelte';

  import { type PageProps } from './$types';

  let { params, data }: PageProps = $props();

  const statementQuery = useQuery(
    api.statement.get,
    { statement: params.statement },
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

  // Open Graph meta tags
  const ogTitle = $derived(
    statement?.claim
      ? `DoubleCheck: "${statement.claim}"`
      : 'DoubleCheck - Fact Checking',
  );
  const ogDescription = $derived(
    statement?.check?.conclusion
      ? statement.check.conclusion
      : statement?.claim
        ? `Fact check: "${statement.claim}"`
        : 'Live fact checking for statements',
  );
  const ogUrl = $derived(
    typeof window !== 'undefined'
      ? window.location.href
      : `https://doublecheck.app/fact/${params.statement}`,
  );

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

<svelte:head>
  <title>{ogTitle}</title>
  <meta name="description" content={ogDescription} />

  <!-- Open Graph / Facebook -->
  <meta property="og:type" content="article" />
  <meta property="og:url" content={ogUrl} />
  <meta property="og:title" content={ogTitle} />
  <meta property="og:description" content={ogDescription} />
  <meta property="og:site_name" content="DoubleCheck" />

  <!-- Twitter -->
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:url" content={ogUrl} />
  <meta name="twitter:title" content={ogTitle} />
  <meta name="twitter:description" content={ogDescription} />

  {#if statement?.claim}
    <meta
      property="article:published_time"
      content={new Date(statement._creationTime).toISOString()}
    />
  {/if}
  {#if statement?.topic}
    <meta property="article:tag" content={statement.topic} />
  {/if}
</svelte:head>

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
          <ShareButton statementId={params.statement} />
        </div>
      </div>
    </div>
  </div>
</div>
