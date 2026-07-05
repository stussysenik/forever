/**
 * The merged blog feed — single source of truth for post ORDER.
 *
 * Used by both /blog (the index list) and /blog/[slug] (prev/next
 * navigation), so the "older / newer" links always agree with the index.
 *
 * The `.server.ts` suffix makes SvelteKit enforce that this never leaks
 * into the client bundle — it runs at build time only (site is prerendered).
 */
import type { SanityPost } from '$lib/sanity/types';
import { client } from '$lib/sanity/client';
import { postsQuery } from '$lib/sanity/queries';
import { markdownPostMetas } from '$lib/posts/meta';
import { type BlogPostMeta, wordsToReadTime } from '$lib/posts/types';

/**
 * Emergency takedown list ONLY — normally empty. Sanity is the source of truth
 * for what's published: the public (token-less) client never returns draft
 * documents, so unpublishing a post in the Studio is what hides it. Add a slug
 * here solely to force-hide a CMS post in code without touching the Studio;
 * for everything else prefer the declarative gates in `isPublished()`.
 */
export const DRAFT_SLUGS = new Set<string>([]);

/**
 * The ONE rule that decides whether a post reaches the public feed. Every
 * surface (the index, prev/next, and the direct /blog/[slug] route) funnels
 * through this, so a post can never be visible in one place and 404 in another.
 *
 * A post is public only if ALL hold — default-deny, so a malformed or
 * unfinished post fails closed instead of leaking:
 *   1. not flagged `draft: true`
 *   2. not on the explicit DRAFT_SLUGS denylist
 *   3. has a valid `publishedAt`
 *   4. that date is not in the future (scheduled posts appear on the next build)
 */
export function isPublished(post: BlogPostMeta, now: number = Date.now()): boolean {
	if (post.draft) return false;
	if (DRAFT_SLUGS.has(post.slug)) return false;
	const ts = new Date(post.publishedAt).getTime();
	if (Number.isNaN(ts)) return false;
	return ts <= now;
}

export async function mergedFeed(): Promise<BlogPostMeta[]> {
	const sanityPosts: (SanityPost & { words?: number })[] = await client.fetch(postsQuery);

	const sanity: BlogPostMeta[] = sanityPosts.map((post) => ({
		slug: post.slug.current,
		title: post.title,
		publishedAt: post.publishedAt,
		excerpt: post.excerpt,
		tags: post.tags,
		readTime: wordsToReadTime(post.words ?? 0),
		source: 'sanity' as const,
		draft: false,
	}));

	const markdown = markdownPostMetas();

	// Markdown wins slug collisions — a repo post can deliberately override
	// a CMS draft of the same slug without deleting it in the Studio.
	const markdownSlugs = new Set(markdown.map((post) => post.slug));
	return [...markdown, ...sanity.filter((post) => !markdownSlugs.has(post.slug))]
		.filter((post) => isPublished(post))
		.sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());
}

/** Adjacent posts in feed order — `newer` and `older` neighbors of a slug. */
export async function adjacentPosts(slug: string): Promise<{
	newer: BlogPostMeta | null;
	older: BlogPostMeta | null;
}> {
	const feed = await mergedFeed();
	const index = feed.findIndex((post) => post.slug === slug);
	if (index === -1) return { newer: null, older: null };
	return {
		newer: index > 0 ? feed[index - 1] : null,
		older: index < feed.length - 1 ? feed[index + 1] : null,
	};
}
