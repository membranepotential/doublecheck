import type { RequestHandler } from './$types';
import { PUBLIC_CONVEX_SITE_URL } from '$env/static/public';

export const POST: RequestHandler = ({ request }) => {
  const url = new URL(`${PUBLIC_CONVEX_SITE_URL}/upload`);
  const newRequest = new Request(url, request);
  return fetch(newRequest, { redirect: 'manual' });
};
