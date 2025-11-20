import { error } from '@sveltejs/kit';

import type { User } from '$convex/auth';
import type { LayoutLoad } from './$types';

export const load: LayoutLoad = async ({
  parent,
}): Promise<{ currentUser: User }> => {
  const { currentUser } = await parent();

  if (!currentUser) {
    error(401, 'Unauthorized');
  }

  return { currentUser };
};
