import type { PageServerLoad } from './$types';
import { fetchLikes } from '$lib/arena/client';

// The root +layout.ts prerenders every page at build time. That would freeze
// the board to whatever Are.na held at deploy, defeating the whole point — so
// /likes opts out and runs as an ISR route instead.
export const prerender = false;

// Vercel ISR: serve a cached render instantly, revalidate in the background at
// most once per 60s. Near-live with no rebuild; the client poll (see
// +page.svelte) closes the rest of the gap between revalidations.
export const config = { isr: { expiration: 60 } };

export const load: PageServerLoad = async ({ fetch }) => {
	return await fetchLikes(fetch);
};
