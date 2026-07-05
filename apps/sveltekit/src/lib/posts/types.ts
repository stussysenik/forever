/**
 * Unified blog post metadata — the single shape every post source
 * (Sanity CMS, local markdown) is normalized into before rendering.
 *
 * WHY: the /blog index and post pages should never care where a post came
 * from. By converging on one serializable meta type at the load-function
 * boundary, the UI renders both sources through identical components and
 * the design system stays consistent by construction, not by discipline.
 */
export interface BlogPostMeta {
	/** URL segment: /blog/<slug> */
	slug: string;
	title: string;
	/** ISO date string — both sources sort on this */
	publishedAt: string;
	excerpt?: string;
	tags?: string[];
	/** Minutes, precomputed server-side (~200 wpm) so cards never differ */
	readTime: number;
	/** Provenance — kept for tooling/debugging; the UI renders both identically */
	source: 'sanity' | 'markdown';
	/** True = work-in-progress; gated out of the public feed. See isPublished(). */
	draft?: boolean;
}

/** Frontmatter contract for files in src/lib/posts/content/*.md */
export interface MarkdownFrontmatter {
	title: string;
	publishedAt: string;
	excerpt?: string;
	tags?: string[];
	/**
	 * Set `draft: true` to keep a post out of the public feed while it's still
	 * being written — it stays in the repo but never prerenders. The single,
	 * declarative guardrail that replaces hand-maintained slug denylists.
	 */
	draft?: boolean;
}

/** Shared read-time heuristic so Sanity and markdown posts agree. */
export function wordsToReadTime(words: number): number {
	return Math.max(1, Math.ceil(words / 200));
}
