<script lang="ts">
  import type { Doc } from '../../convex/_generated/dataModel.js';

  interface Props {
    statements: Doc<'statements'>[];
  }

  let { statements }: Props = $props();

  // Calculate pie chart data - fully reactive to statements changes
  const chartData = $derived(() => {
    const counts = {
      confirmed: 0,
      refuted: 0,
      conflicting: 0,
      processing: 0,
    };

    // Ensure we're reacting to the actual statements array
    const currentStatements = statements || [];

    currentStatements.forEach((statement) => {
      if (!statement?.check) {
        counts.processing++;
      } else {
        const factual = statement.check.factual;
        switch (factual) {
          case 'confirmed':
            counts.confirmed++;
            break;
          case 'refuted':
            counts.refuted++;
            break;
          case 'uncertain':
            counts.conflicting++;
            break;
          default:
            counts.processing++;
        }
      }
    });

    return counts;
  });

  const total = $derived(statements.length);

  const colors = {
    confirmed: '#86efac', // green-300
    refuted: '#fca5a5', // red-300
    conflicting: '#fbbf24', // yellow-400
    processing: '#9ca3af', // gray-400
  };

  const labels = {
    confirmed: 'Confirmed',
    refuted: 'Refuted',
    conflicting: 'Conflicting',
    processing: 'Processing',
  };

  // Calculate pie chart segments (only include segments with data)
  const chartSegments = $derived(() => {
    if (total === 0) return [];

    const segments = [];
    let currentAngle = 0;
    const statusOrder = [
      'processing',
      'confirmed',
      'refuted',
      'conflicting',
    ] as const;

    // Only include segments that have counts > 0
    statusOrder.forEach((key) => {
      const count = chartData[key];

      if (count > 0) {
        const angle = (count / total) * 360;
        const percentage = (count / total) * 100;

        segments.push({
          key,
          label: labels[key],
          count,
          percentage: percentage.toFixed(1),
          startAngle: currentAngle,
          endAngle: currentAngle + angle,
          color: colors[key],
        });

        currentAngle += angle;
      }
    });

    return segments;
  });

  // Legend items (show all statuses, even with 0 counts)
  const legendItems = $derived(() => {
    const statusOrder = [
      'processing',
      'confirmed',
      'refuted',
      'conflicting',
    ] as const;
    return statusOrder.map((key) => ({
      key,
      label: labels[key],
      count: chartData[key],
      percentage:
        total > 0 ? ((chartData[key] / total) * 100).toFixed(1) : '0.0',
      color: colors[key],
    }));
  });

  // Create SVG path for pie slice
  function createPath(
    centerX: number,
    centerY: number,
    radius: number,
    startAngle: number,
    endAngle: number,
  ): string {
    const start = polarToCartesian(centerX, centerY, radius, endAngle);
    const end = polarToCartesian(centerX, centerY, radius, startAngle);
    const largeArcFlag = endAngle - startAngle <= 180 ? '0' : '1';

    return [
      'M',
      centerX,
      centerY,
      'L',
      start.x,
      start.y,
      'A',
      radius,
      radius,
      0,
      largeArcFlag,
      0,
      end.x,
      end.y,
      'Z',
    ].join(' ');
  }

  function polarToCartesian(
    centerX: number,
    centerY: number,
    radius: number,
    angleInDegrees: number,
  ) {
    const angleInRadians = ((angleInDegrees - 90) * Math.PI) / 180.0;
    return {
      x: centerX + radius * Math.cos(angleInRadians),
      y: centerY + radius * Math.sin(angleInRadians),
    };
  }
</script>

<div class="bg-card-bg border border-stone-800 rounded-lg p-6">
  <h3 class="text-lg font-geist font-semibold text-app-primary mb-6">
    Fact Check Results
  </h3>

  {#if total === 0}
    <div class="flex items-center justify-center h-64 text-gray-500">
      <p class="font-afacad">No facts checked yet</p>
    </div>
  {:else}
    <div class="flex flex-col items-center">
      <!-- Debug info -->
      <div class="text-xs text-green-400 mb-2 p-2 bg-gray-800 rounded">
        Total: {total}, Segments: {chartSegments.length}, Data: {JSON.stringify(
          chartData,
        )}
      </div>

      <!-- Pie Chart -->
      <svg
        width="200"
        height="200"
        class="mb-6"
        style="border: 1px solid #444;"
      >
        <!-- Background circle for reference -->
        <circle
          cx="100"
          cy="100"
          r="80"
          fill="none"
          stroke="#333"
          stroke-width="1"
          opacity="0.3"
        />

        {#each chartSegments as segment (segment.key)}
          <path
            d={createPath(100, 100, 80, segment.startAngle, segment.endAngle)}
            fill={segment.color}
            stroke="#fff"
            stroke-width="1"
            class="transition-all duration-500 ease-in-out"
          />
        {/each}

        <!-- Center dot -->
        <circle cx="100" cy="100" r="3" fill="#fff" />
      </svg>

      <!-- Legend -->
      <div class="space-y-2 w-full">
        {#each legendItems as item (item.key)}
          <div
            class="flex items-center justify-between transition-all duration-300"
          >
            <div class="flex items-center gap-3">
              <div
                class="w-4 h-4 rounded-sm transition-colors duration-300"
                style="background-color: {item.color}"
              ></div>
              <span class="font-afacad text-sm text-gray-300">{item.label}</span
              >
            </div>
            <div class="text-right">
              <span
                class="font-afacad text-sm text-gray-400 transition-all duration-300"
              >
                {item.count}
              </span>
              <span
                class="font-afacad text-xs text-gray-500 ml-1 transition-all duration-300"
              >
                ({item.percentage}%)
              </span>
            </div>
          </div>
        {/each}
      </div>

      <!-- Total -->
      <div class="mt-4 pt-4 border-t border-stone-700 w-full">
        <div class="flex items-center justify-between">
          <span class="font-afacad text-sm font-semibold text-gray-300"
            >Total Facts</span
          >
          <span class="font-afacad text-sm font-semibold text-app-primary"
            >{total}</span
          >
        </div>
      </div>
    </div>
  {/if}
</div>
