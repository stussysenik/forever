/**
 * JSON Feed 1.1 (jsonfeed.org) for /blog — same merged source as feed.xml.
 */
import { mergedFeed } from '$lib/posts/feed.server';

export const prerender = true;

const SITE_URL = 'https://stussysenik.com';

export async function GET() {
	const posts = await mergedFeed();

	const feed = {
		version: 'https://jsonfeed.org/version/1.1',
		title: 'Notes — Stüssy Senik',
		home_page_url: `${SITE_URL}/blog`,
		feed_url: `${SITE_URL}/feed.json`,
		description:
			'Atomic notes on WebGPU, graphics programming, creative technology, and design engineering.',
		items: posts.map((post) => ({
			id: `${SITE_URL}/blog/${post.slug}`,
			url: `${SITE_URL}/blog/${post.slug}`,
			title: post.title,
			date_published: new Date(post.publishedAt).toISOString(),
			...(post.excerpt ? { summary: post.excerpt } : {}),
			...(post.tags?.length ? { tags: post.tags } : {}),
		})),
	};

	return new Response(JSON.stringify(feed, null, '\t'), {
		headers: { 'Content-Type': 'application/feed+json; charset=utf-8' },
	});
}
