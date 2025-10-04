import { createSvelteKitHandler } from '@mmailaender/convex-better-auth-svelte/sveltekit';

export const config = {
	split: true
};

export const { GET, POST } = createSvelteKitHandler();
