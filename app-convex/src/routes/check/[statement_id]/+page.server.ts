import { error } from '@sveltejs/kit';

import { api } from '$convex/_generated/api';
import type { Id } from '$convex/_generated/dataModel';
import { createConvexHttpClient } from '@mmailaender/convex-better-auth-svelte/sveltekit';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params, locals }) => {
  const client = createConvexHttpClient({ token: locals.token });

  try {
    const statementId = params.statement_id as Id<'statements'>;
    const statement = await client.query(api.statement.getById, {
      statementId,
    });

    if (!statement) {
      throw error(404, 'Statement not found');
    }

    return {
      statement,
    };
  } catch (err) {
    console.error('Error loading statement:', err);
    throw error(404, 'Statement not found');
  }
};
