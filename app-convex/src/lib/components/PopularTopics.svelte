<script lang="ts">
  import type { Doc } from '../../convex/_generated/dataModel.js';

  interface Props {
    statements: Doc<'statements'>[];
  }

  let { statements }: Props = $props();

  // Calculate topic occurrence and relevancy
  const topTopics = $derived(() => {
    if (!statements || statements.length === 0) return [];

    const completedStatements = statements.filter((s) => s.check);
    const totalStatements = statements.length;
    const completedCount = completedStatements.length;

    // Calculate topic metrics
    const topicMetrics = statements.reduce(
      (acc, statement, index) => {
        if (statement.topic) {
          const topic = statement.topic.trim();
          if (topic) {
            if (!acc[topic]) {
              acc[topic] = {
                occurrences: 0,
                completedChecks: 0,
                recentWeight: 0,
                hasCompleted: false,
              };
            }

            acc[topic].occurrences++;

            // Add recency weight (recent statements have higher weight)
            const recencyWeight = 1 - (index / totalStatements) * 0.3; // 0.7 to 1.0 range
            acc[topic].recentWeight += recencyWeight;

            // Track completed checks for this topic
            if (statement.check) {
              acc[topic].completedChecks++;
              acc[topic].hasCompleted = true;
            }
          }
        }
        return acc;
      },
      {} as Record<
        string,
        {
          occurrences: number;
          completedChecks: number;
          recentWeight: number;
          hasCompleted: boolean;
        }
      >,
    );

    // Calculate relevancy score and create final ranking
    return Object.entries(topicMetrics)
      .map(([topic, metrics]) => {
        const occurrenceScore = metrics.occurrences / totalStatements;
        const recencyScore = metrics.recentWeight / metrics.occurrences; // Average recency
        const completionBonus = metrics.hasCompleted ? 1.2 : 1.0; // 20% bonus for having completed checks

        // Weighted relevancy score
        const relevancy =
          (occurrenceScore * 0.6 + recencyScore * 0.4) * completionBonus;

        return {
          topic,
          occurrences: metrics.occurrences,
          completedChecks: metrics.completedChecks,
          relevancy: relevancy,
          relevancyScore: (relevancy * 100).toFixed(1),
          percentage: ((metrics.occurrences / totalStatements) * 100).toFixed(
            1,
          ),
        };
      })
      .sort((a, b) => b.relevancy - a.relevancy) // Sort by relevancy score
      .slice(0, 5);
  });

  const totalStatements = $derived(statements.length);
  const hasTopics = $derived(topTopics.length > 0);
</script>

{#if hasTopics}
  <div class="bg-card-bg border border-stone-800 rounded-lg p-6">
    <h3 class="text-lg font-geist font-semibold text-app-primary mb-6">
      Popular Topics
    </h3>

    <div class="space-y-3">
      {#each topTopics as topic, index (topic.topic)}
        <div
          class="flex items-center gap-4 p-3 rounded-lg bg-stone-900/30 transition-all duration-300 hover:bg-stone-900/50"
        >
          <!-- Rank -->
          <div
            class="flex items-center justify-center w-8 h-8 bg-app-primary/20 rounded-full flex-shrink-0"
          >
            <span class="font-geist font-semibold text-app-primary text-sm">
              {index + 1}
            </span>
          </div>

          <!-- Topic Name -->
          <div class="flex-1 min-w-0">
            <p class="font-afacad text-gray-200 text-sm font-medium truncate">
              {topic.topic}
            </p>
          </div>

          <!-- Stats -->
          <div class="flex items-center gap-4 flex-shrink-0">
            <!-- Occurrence Count -->
            <div class="text-center">
              <div class="font-geist text-app-primary text-lg font-semibold">
                {topic.occurrences}
              </div>
              <div class="font-afacad text-xs text-gray-400">
                occurrence{topic.occurrences === 1 ? '' : 's'}
              </div>
            </div>

            <!-- Relevancy Score -->
            <div class="text-center">
              <div class="font-geist text-green-400 text-sm font-semibold">
                {topic.relevancyScore}
              </div>
              <div class="font-afacad text-xs text-gray-400">relevancy</div>
            </div>

            <!-- Visual indicator -->
            <div class="flex flex-col gap-1">
              <!-- Occurrence bar -->
              <div class="w-8 h-1.5 bg-stone-700 rounded-full overflow-hidden">
                <div
                  class="h-full bg-app-primary rounded-full transition-all duration-500"
                  style="width: {topic.percentage}%"
                ></div>
              </div>
              <!-- Relevancy bar -->
              <div class="w-8 h-1.5 bg-stone-700 rounded-full overflow-hidden">
                <div
                  class="h-full bg-green-400 rounded-full transition-all duration-500"
                  style="width: {Math.min(
                    100,
                    parseFloat(topic.relevancyScore),
                  )}%"
                ></div>
              </div>
            </div>
          </div>
        </div>
      {/each}
    </div>

    <!-- Summary -->
    <div class="mt-4 pt-4 border-t border-stone-700">
      <div class="flex items-center justify-between text-sm">
        <span class="font-afacad text-gray-400">
          Top {topTopics.length} most relevant {topTopics.length === 1
            ? 'topic'
            : 'topics'}
        </span>
        <span class="font-afacad text-gray-400">
          from {totalStatements}
          {totalStatements === 1 ? 'statement' : 'statements'}
        </span>
      </div>
      <div class="mt-2 text-xs text-gray-500 font-afacad">
        Ranked by occurrence frequency + recency + completion rate
      </div>
    </div>
  </div>
{/if}
