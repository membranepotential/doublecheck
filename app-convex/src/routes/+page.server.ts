import { api } from '$convex/_generated/api';
import { createConvexHttpClient } from '@mmailaender/convex-better-auth-svelte/sveltekit';
import type { PageServerLoad } from './$types';

import type { User } from '$convex/auth';

export const load: PageServerLoad = async ({ locals }): Promise<{ currentUser: User | null }> => {
	const client = createConvexHttpClient({ token: locals.token });

	const currentUser = await client.query(api.auth.getCurrentUser, {});
	return { currentUser };
};
