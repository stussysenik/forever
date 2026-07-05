/**
 * /blog index — one unified, pre-sorted feed (Sanity + local markdown).
 *
 * Runs once at build time (the site is fully prerendered), so the Sanity
 * fetch costs nothing at runtime. Everything returned here is plain JSON:
 * the page component never learns which CMS a post came from unless it
 * inspects `source`, which keeps the rendering — and the design — identical.
 */
import { mergedFeed } from '$lib/posts/feed.server';
import type { BlogPostMeta } from '$lib/posts/types';

export async function load(): Promise<{ posts: BlogPostMeta[] }> {
	return { posts: await mergedFeed() };
}
