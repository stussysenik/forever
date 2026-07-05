import type { PageServerLoad } from './$types';
import { fetchLikes } from '$lib/arena/client';

// Same posture as /likes: opt out of the global prerender and run as an ISR
// route so the embedded board stays near-live instead of frozen at build time.
export const prerender = false;
export const config = { isr: { expiration: 60 } };

export const load: PageServerLoad = async ({ fetch }) => {
	return await fetchLikes(fetch);
};
