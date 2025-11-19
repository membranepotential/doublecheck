import { createConvexHttpClient } from '@mmailaender/convex-better-auth-svelte/sveltekit';

import { api } from '$convex/_generated/api';
import type { User } from '$convex/auth';
import type { LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = async ({
  locals,
  depends,
}): Promise<{ currentUser: User | null }> => {
  depends('auth:token');
  if (locals.token) {
    const client = createConvexHttpClient({ token: locals.token });
    const currentUser = await client.query(api.auth.getCurrentUser, {});
    return { currentUser };
  } else {
    return { currentUser: null };
  }
};
