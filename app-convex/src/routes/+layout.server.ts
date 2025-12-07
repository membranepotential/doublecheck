import {
  createConvexHttpClient,
  getAuthState,
} from '@mmailaender/convex-better-auth-svelte/sveltekit';

import { api } from '$convex/_generated/api';
import { createAuth } from '$convex/auth';

import type { LayoutServerLoad } from './$types';

export const load = (async ({ locals, cookies, depends }) => {
  depends('auth:token');
  const client = createConvexHttpClient({ token: locals.token });
  const authState = await getAuthState(createAuth, cookies);

  try {
    const currentUser = await client.query(api.auth.getCurrentUser, {});
    return { currentUser, authState };
  } catch {
    return { currentUser: null, authState };
  }
}) satisfies LayoutServerLoad;
