import { redirect } from '@sveltejs/kit';

import type { User } from '$convex/auth';
import type { LayoutLoad } from './$types';

export const load: LayoutLoad = async ({
  parent,
}): Promise<{ currentUser: User }> => {
  const { currentUser } = await parent();

  if (!currentUser) {
    redirect(307, '/');
  }

  return { currentUser };
};
