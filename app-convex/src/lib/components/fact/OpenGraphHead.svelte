<script lang="ts">
  import { type Statement } from '$convex/statement';

  interface Props {
    statement: Statement;
  }

  const { statement }: Props = $props();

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
      : `https://doublecheck.app/fact/${statement._id}`,
  );
</script>

<svelte:head>
  <title
    >{statement ? `Check: "${statement.claim}"` : 'Statement Check'} - DoubleCheck</title
  >
  <meta
    name="description"
    content={statement
      ? `Fact check result for: "${statement.claim}"`
      : 'Statement fact check'}
  />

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
