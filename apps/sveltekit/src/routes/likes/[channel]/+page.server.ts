import type { PageServerLoad } from './$types';
import { error } from '@sveltejs/kit';
import { fetchChannel } from '$lib/arena/client';

// Dynamic per-channel view. prerender must be off (the root layout prerenders):
// a [param] route has no build-time entries, and the data is live anyway.
export const prerender = false;

export const config = { isr: { expiration: 60 } };

export const load: PageServerLoad = async ({ params, fetch }) => {
	// fetchChannel returns null for a private or non-existent slug — never expose
	// a private board through a guessed URL.
	const data = await fetchChannel(params.channel, fetch);
	if (!data) throw error(404, 'No such public space.');
	return data;
};
