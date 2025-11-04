import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'edge-runtime',
    server: { deps: { inline: ['convex-test', '@anthropic-ai/sdk'] } },
    setupFiles: ['src/convex/tests/convex.setup.ts'],
  },
});
