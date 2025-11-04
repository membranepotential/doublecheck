import path from 'path';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'edge-runtime',
    server: { deps: { inline: ['convex-test'] } },
    setupFiles: [
      path.join(import.meta.dirname, 'src/convex/tests/convex.setup.ts'),
    ],
  },
});
