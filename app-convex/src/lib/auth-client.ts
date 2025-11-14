import { createAuthClient } from 'better-auth/svelte';
import { convexClient } from '@convex-dev/better-auth/client/plugins';

export const authClient = createAuthClient({
  plugins: [convexClient()],
  // Configure baseURL to prevent redirect issues
  baseURL:
    typeof window !== 'undefined'
      ? window.location.origin + '/api/auth'
      : undefined,
});
