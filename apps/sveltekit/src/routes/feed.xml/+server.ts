/**
 * RSS 2.0 feed for /blog — generated at build time from the same merged
 * feed (Sanity + markdown) as the index, so subscribers see exactly what
 * the site shows. The blog header and post subscribe box link here.
 */
import { mergedFeed } from '$lib/posts/feed.server';

export const prerender = true;

const SITE_URL = 'https://stussysenik.com';

function escapeXml(text: string): string {
	return text
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;');
}

export async function GET() {
	const posts = await mergedFeed();

	const items = posts
		.map(
			(post) => `\t\t<item>
\t\t\t<title>${escapeXml(post.title)}</title>
\t\t\t<link>${SITE_URL}/blog/${post.slug}</link>
\t\t\t<guid isPermaLink="true">${SITE_URL}/blog/${post.slug}</guid>
\t\t\t<pubDate>${new Date(post.publishedAt).toUTCString()}</pubDate>
${post.excerpt ? `\t\t\t<description>${escapeXml(post.excerpt)}</description>` : ''}
\t\t</item>`
		)
		.join('\n');

	const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
\t<channel>
\t\t<title>Notes — Stüssy Senik</title>
\t\t<link>${SITE_URL}/blog</link>
\t\t<description>Atomic notes on WebGPU, graphics programming, creative technology, and design engineering.</description>
\t\t<language>en-us</language>
${items}
\t</channel>
</rss>`;

	return new Response(xml, {
		headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' },
	});
}
