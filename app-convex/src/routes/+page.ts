import type { PageLoad } from './$types';

export const load: PageLoad = async ({ url }) => {
  const promoCode = url.searchParams.get('promo');
  return { promoCode };
};
