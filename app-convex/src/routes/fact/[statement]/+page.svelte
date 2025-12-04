<script lang="ts">
  import Header from '$lib/components/Header.svelte';
  import OpenGraphHead from '$lib/components/fact/OpenGraphHead.svelte';
  import FactHeaderActions from '$lib/components/fact/FactHeaderActions.svelte';
  import StatementSection from '$lib/components/fact/StatementSection.svelte';
  import SummarySection from '$lib/components/fact/SummarySection.svelte';
  import SourcesList from '$lib/components/fact/SourcesList.svelte';
  import PopularChecksSection from '$lib/components/fact/PopularChecksSection.svelte';
  import type { PageProps } from './$types';

  const { data }: PageProps = $props();
  const statement = $derived(data.statement);

  // Sample data for popular checks
  const popularChecks = [
    {
      status: 'confirmed' as const,
      text: '"The FTC was given the authority to police mergers and monopolies."',
      icon: '/assets/check-circle-green.svg',
    },
    {
      status: 'refuted' as const,
      text: '"The Federal Trade Commission was created against the backdrop of the robber barons and the industrial trusts."',
      icon: '/assets/cross-circle-red.svg',
    },
    {
      status: 'confirmed' as const,
      text: '"The Federal Trade Commission was created in 1914."',
      icon: '/assets/check-circle-green.svg',
    },
    {
      status: 'confirmed' as const,
      text: '"The Federal Trade Commission was created against the backdrop of the robber barons and the industrial trusts."',
      icon: '/assets/check-circle-green.svg',
    },
    {
      status: 'refuted' as const,
      text: '"The FTC was given the authority to police mergers and monopolies."',
      icon: '/assets/cross-circle-red.svg',
    },
    {
      status: 'confirmed' as const,
      text: '"The FTC was given the authority to police mergers and monopolies."',
      icon: '/assets/check-circle-green.svg',
    },
  ];
</script>

<OpenGraphHead {statement} />

<div class="flex flex-col min-h-screen w-full">
  <!-- Shared Header -->
  <Header>
    <FactHeaderActions />
  </Header>

  <!-- Main Content -->
  <main class="flex-1 px-[10px] lg:px-[73px] py-[10px] w-full mx-auto">
    <!-- Statement + Summary (side-by-side on desktop) -->
    <div
      class="flex flex-col lg:flex-row gap-[16px] lg:gap-[40px] items-start lg:items-start min-h-[320px] lg:min-h-[50vh] my-0 lg:my-12"
    >
      <!-- Statement (left) -->
      <div class="w-full lg:w-3/5 lg:flex-1 lg:pr-[24px]">
        <StatementSection {statement} />
      </div>

      <!-- Summary (right) -->
      {#if statement?.check?.conclusion}
        <div class="w-full lg:w-2/5">
          <SummarySection conclusion={statement.check.conclusion} />
        </div>
      {/if}
    </div>

    <!-- Sources -->
    {#if statement?.check?.sources && statement.check.sources.length > 0}
      <SourcesList sources={statement.check.sources} />
    {/if}

    <!-- Popular Checks -->
    <PopularChecksSection checks={popularChecks} />
  </main>
</div>
