/**
 * /are.na — a vanity route that just bounces out to the real Are.na profile.
 *
 * It's a +server endpoint (not a page), so SvelteKit's client router treats an
 * in-app link to it as a full navigation and lets the redirect happen at the
 * network layer. Opted out of prerender because a redirect has nothing static
 * to emit.
 */
import { redirect } from '@sveltejs/kit';

export const prerender = false;

const ARENA_PROFILE = 'https://www.are.na/stussy-senik';

export function GET() {
	redirect(308, ARENA_PROFILE);
}
