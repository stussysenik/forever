import type { PageServerLoad } from './$types';
import { fetchChannelList } from '$lib/arena/client';

// Static segment "miscellaneous" — takes precedence over the sibling [channel]
// dynamic route, so it resolves here, not as a channel named "miscellaneous".
export const prerender = false;

// The channel directory changes far less often than a single board, so a longer
// ISR window (5 min) is plenty.
export const config = { isr: { expiration: 300 } };

export const load: PageServerLoad = async ({ fetch }) => {
	return await fetchChannelList(fetch);
};
