import { createConvexHttpClient } from '@mmailaender/convex-better-auth-svelte/sveltekit';
import { error } from '@sveltejs/kit';

import { api } from '$convex/_generated/api';
import type { User } from '$convex/auth';
import type { LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = async ({
  locals,
  depends,
}): Promise<{ currentUser: User; balance: number }> => {
  depends('app:token');
  const client = createConvexHttpClient({ token: locals.token });
  const currentUser = await client.query(api.auth.getCurrentUser, {});

  if (!currentUser) {
    error(401, 'Unauthorized');
  }

  const balance = await client.query(api.credit.balance, {});

  return { currentUser, balance: balance ?? 0 };
};
