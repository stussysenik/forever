/**
 * Build-time metadata for local markdown (SSG) posts.
 *
 * HOW THIS WORKS (Vite + mdsvex, a classic SvelteKit blog pattern):
 * - `import.meta.glob` is a Vite compile-time feature: the pattern is
 *   expanded at build time into real imports, so adding a .md file to
 *   content/ is all it takes to publish — no registry to maintain.
 * - mdsvex (configured in svelte.config.js) compiles each .md into a Svelte
 *   component and exposes its frontmatter as a `metadata` named export.
 *   `{ import: 'metadata' }` pulls only that export, so this module stays
 *   tiny — no post bodies are bundled here.
 * - The second glob with `query: '?raw'` bypasses mdsvex and returns the
 *   plain file text, which we only use to count words for read time.
 *
 * This module is imported by *server* load functions; with the site fully
 * prerendered, all of this executes once at build time.
 */
import { type BlogPostMeta, type MarkdownFrontmatter, wordsToReadTime } from './types';

const frontmatter = import.meta.glob<MarkdownFrontmatter>('./content/*.md', {
	eager: true,
	import: 'metadata',
});

const rawSources = import.meta.glob<string>('./content/*.md', {
	eager: true,
	import: 'default',
	query: '?raw',
});

/** './content/hello-world.md' → 'hello-world' — the filename IS the slug. */
function pathToSlug(path: string): string {
	return path.replace(/^.*\//, '').replace(/\.md$/, '');
}

function countWords(raw: string): number {
	// Strip the frontmatter block so YAML keys don't inflate read time.
	const body = raw.replace(/^---[\s\S]*?---/, '');
	return body.split(/\s+/).filter(Boolean).length;
}

/** All local markdown posts, normalized to the unified meta shape. */
export function markdownPostMetas(): BlogPostMeta[] {
	return Object.entries(frontmatter).map(([path, meta]) => ({
		slug: pathToSlug(path),
		title: meta.title,
		publishedAt: meta.publishedAt,
		excerpt: meta.excerpt,
		tags: meta.tags,
		readTime: wordsToReadTime(countWords(rawSources[path] ?? '')),
		source: 'markdown' as const,
		draft: meta.draft ?? false,
	}));
}

/** Meta for a single markdown post, or null if the slug isn't one. */
export function markdownPostMeta(slug: string): BlogPostMeta | null {
	return markdownPostMetas().find((meta) => meta.slug === slug) ?? null;
}
