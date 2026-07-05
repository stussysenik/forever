/**
 * Server half of the post page: resolves everything *serializable*.
 *
 * - Markdown slug → return its meta (title/date/readTime); the compiled
 *   Svelte component itself can't cross the server→client boundary, so the
 *   sibling +page.ts attaches it.
 * - Otherwise → fetch the full Sanity post, 404 if unknown.
 * - Both also get prev/next neighbors from the merged feed so long-form
 *   readers can keep going (Substack-style "older / newer" footer nav).
 */
import { error } from '@sveltejs/kit';
import type { SanityPost } from '$lib/sanity/types';
import { client } from '$lib/sanity/client';
import { postBySlugQuery } from '$lib/sanity/queries';
import { markdownPostMeta } from '$lib/posts/meta';
import { mergedFeed, adjacentPosts } from '$lib/posts/feed.server';
import { renderSanityMath } from '$lib/sanity/math.server';
import type { BlogPostMeta } from '$lib/posts/types';

export async function load({ params }): Promise<{
	post: SanityPost | null;
	markdownMeta: BlogPostMeta | null;
	newer: BlogPostMeta | null;
	older: BlogPostMeta | null;
}> {
	// Single source of truth for visibility: a post is reachable here ONLY if
	// it survives the same publish gate as the index feed. Drafts, future-dated,
	// and denylisted slugs all 404 — no separate rule to drift out of sync.
	const feed = await mergedFeed();
	if (!feed.some((post) => post.slug === params.slug)) error(404, 'Post not found');

	const { newer, older } = await adjacentPosts(params.slug);

	const markdownMeta = markdownPostMeta(params.slug);
	if (markdownMeta) {
		return { post: null, markdownMeta, newer, older };
	}

	const post: SanityPost | null = await client.fetch(postBySlugQuery, { slug: params.slug });
	if (!post) {
		error(404, 'Post not found');
	}

	// Typeset LaTeX here, server-side, so the client never needs KaTeX JS —
	// the markdown path gets the same treatment at build time via mdsvex.
	if (post.body) {
		post.body = renderSanityMath(post.body);
	}

	return { post, markdownMeta: null, newer, older };
}
