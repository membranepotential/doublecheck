import { api } from '$convex/_generated/api';
import { ConvexHttpClient } from 'convex/browser';
import type { PageServerLoad } from './$types';
import { PUBLIC_CONVEX_URL } from '$env/static/public';
import { error } from '@sveltejs/kit';

export const load: PageServerLoad = async ({ params }) => {
  // Validate that statement parameter exists
  if (!params.statement) {
    error(404, 'Statement not found');
  }

  const client = new ConvexHttpClient(PUBLIC_CONVEX_URL);

  try {
    const statement = await client.query(api.statement.get, {
      statement: params.statement,
    });

    return { statement };
  } catch (e) {
    error(404, 'Statement not found');
  }
};
