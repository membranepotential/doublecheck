import path from 'path';
import { defineConfig } from 'vitest/config';
import { playwright } from '@vitest/browser-playwright';

export default defineConfig({
  test: {
    projects: [
      {
        test: {
          include: ['src/convex/**/*.test.ts'],
          environment: 'edge-runtime',
          server: { deps: { inline: ['convex-test'] } },
          setupFiles: [
            path.join(import.meta.dirname, 'src/convex/tests/convex.setup.ts'),
          ],
        },
      },
      {
        resolve: {
          conditions: ['browser'],
        },
        test: {
          include: ['src/lib/**/*.test.ts'],
          browser: {
            provider: playwright({
              contextOptions: { permissions: ['microphone'] },
              launchOptions: {
                args: [
                  '--use-fake-ui-for-media-stream',
                  '--use-fake-device-for-media-stream',
                ],
              },
            }),
            enabled: true,
            instances: [
              {
                browser: 'chromium',
                headless: true,
              },
            ],
          },
        },
      },
    ],
  },
});
