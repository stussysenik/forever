import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { fetchLikes } from '$lib/arena/client';

// Token-safe polling endpoint. The browser cannot call Are.na directly — that
// would leak the access token — so it polls this same-origin route instead,
// which fetches server-side and returns already-normalized JSON. The token
// never crosses the network to the client.

export const prerender = false;

// 30s ISR: refetch Are.na at most twice a minute no matter how many tabs poll,
// which keeps us well clear of Are.na's rate limits while still feeling live.
export const config = { isr: { expiration: 30 } };

export const GET: RequestHandler = async ({ fetch }) => {
	const data = await fetchLikes(fetch);
	return json(data);
};
