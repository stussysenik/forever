<script lang="ts">
	/**
	 * Shared post shell — the single source of truth for how a blog post
	 * looks AND reads: header, byline, prose typography, plus the long-form
	 * reading apparatus (Substack-style):
	 *
	 *  - reading progress bar (scroll-linked, GPU-only transform)
	 *  - table of contents (right rail / mobile pill, scroll-spy)
	 *  - share row (copy link · X · email)
	 *  - older/newer post navigation
	 *  - subscribe box (RSS / JSON feed / email)
	 *
	 * Both post sources render through this component — Sanity posts pass
	 * PortableText output as children, markdown (mdsvex) posts pass their
	 * compiled component. Every feature here works off the *rendered DOM*
	 * (e.g. the TOC reads h2/h3 out of the body after mount), so it is
	 * source-agnostic by construction: a heading is a heading, whether
	 * PortableText or mdsvex emitted it.
	 */
	import { onMount, type Snippet } from 'svelte';
	import { page } from '$app/stores';
	// KaTeX stylesheet — math is rendered to static HTML at build time
	// (remark-math + rehype-katex in svelte.config.js); only the CSS ships.
	import 'katex/dist/katex.min.css';
	import { heading } from '$lib/styles/typography';
	import { profile } from '$lib/data/content';
	import type { BlogPostMeta } from '$lib/posts/types';
	import TableOfContents from '$lib/components/TableOfContents.svelte';

	interface TocSection {
		id: string;
		label: string;
		children?: TocSection[];
	}

	let {
		meta,
		imageUrl = null,
		newer = null,
		older = null,
		children,
	}: {
		meta: Pick<BlogPostMeta, 'title' | 'publishedAt' | 'tags' | 'readTime'>;
		imageUrl?: string | null;
		newer?: Pick<BlogPostMeta, 'slug' | 'title'> | null;
		older?: Pick<BlogPostMeta, 'slug' | 'title'> | null;
		children: Snippet;
	} = $props();

	let formattedDate = $derived(
		meta.publishedAt
			? new Date(meta.publishedAt).toLocaleDateString('en-US', {
					year: 'numeric',
					month: 'long',
					day: 'numeric',
			  })
			: ''
	);

	let isoDate = $derived(
		meta.publishedAt ? new Date(meta.publishedAt).toISOString().split('T')[0] : ''
	);

	// ---- Reading progress (scroll-linked scaleX — compositor-only, no layout) ----
	let progress = $state(0);

	// ---- Table of contents, extracted from the rendered body ----
	let bodyEl: HTMLElement | undefined = $state();
	let tocSections = $state<TocSection[]>([]);

	function slugifyHeading(text: string): string {
		return text
			.toLowerCase()
			.trim()
			.replace(/[^a-z0-9\s-]/g, '')
			.replace(/\s+/g, '-')
			.replace(/-+/g, '-');
	}

	onMount(() => {
		const onScroll = () => {
			const max = document.documentElement.scrollHeight - window.innerHeight;
			progress = max > 0 ? Math.min(1, window.scrollY / max) : 0;
		};
		onScroll();
		window.addEventListener('scroll', onScroll, { passive: true });
		window.addEventListener('resize', onScroll, { passive: true });

		// Give every h2/h3 a stable anchor id, then mirror the outline into
		// the TOC. Runs once — both PortableText and mdsvex bodies are fully
		// rendered by mount time (no async content).
		if (bodyEl) {
			const seen = new Map<string, number>();
			const sections: TocSection[] = [];
			for (const h of bodyEl.querySelectorAll<HTMLElement>('h2, h3')) {
				const label = h.textContent?.trim() ?? '';
				if (!label) continue;
				if (!h.id) {
					let id = slugifyHeading(label) || 'section';
					const count = seen.get(id) ?? 0;
					seen.set(id, count + 1);
					if (count > 0) id = `${id}-${count}`;
					h.id = id;
				}
				if (h.tagName === 'H3' && sections.length > 0) {
					(sections[sections.length - 1].children ??= []).push({ id: h.id, label });
				} else {
					sections.push({ id: h.id, label });
				}
			}
			tocSections = sections;
		}

		return () => {
			window.removeEventListener('scroll', onScroll);
			window.removeEventListener('resize', onScroll);
		};
	});

	// ---- Share row ----
	let copied = $state(false);
	let copyTimeout: ReturnType<typeof setTimeout> | undefined;

	let shareUrl = $derived($page.url.href);

	async function copyLink() {
		try {
			await navigator.clipboard.writeText(shareUrl);
			copied = true;
			clearTimeout(copyTimeout);
			copyTimeout = setTimeout(() => (copied = false), 1600);
		} catch {
			// Clipboard can be unavailable (permissions, http) — fail silent,
			// the X/email links still work.
		}
	}

	let tweetHref = $derived(
		`https://twitter.com/intent/tweet?text=${encodeURIComponent(meta.title)}&url=${encodeURIComponent(shareUrl)}`
	);
	let mailHref = $derived(
		`mailto:?subject=${encodeURIComponent(meta.title)}&body=${encodeURIComponent(shareUrl)}`
	);
</script>

<!-- Scroll progress — fixed above the header, theme accent -->
<div class="post-progress" style:transform={`scaleX(${progress})`} aria-hidden="true"></div>

{#if tocSections.length >= 2}
	<TableOfContents sections={tocSections} />
{/if}

<article class="post-container">
	<header class="post-header">
		<a href="/blog" class="post-back">&larr; Notes</a>
		<h1 class={heading({ level: 'page' })}>{meta.title}</h1>
		<div class="post-meta">
			<span class="post-author">{profile.name}</span>
			<span class="post-meta-sep" aria-hidden="true">·</span>
			<time datetime={isoDate} class="post-date">{formattedDate}</time>
			<span class="post-read">{meta.readTime} min read</span>
		</div>
		{#if meta.tags && meta.tags.length > 0}
			<div class="post-tags">
				{#each meta.tags as tag}
					<span class="post-tag">{tag}</span>
				{/each}
			</div>
		{/if}
	</header>

	{#if imageUrl}
		<img class="post-featured-image" src={imageUrl} alt={meta.title} loading="lazy" />
	{/if}

	<div class="prose prose-sm max-w-none post-body" bind:this={bodyEl}>
		{@render children()}
	</div>

	<!-- Share row -->
	<div class="post-share">
		<span class="post-share-label">Share</span>
		<button type="button" class="post-share-btn" onclick={copyLink}>
			{copied ? 'copied ✓' : 'copy link'}
		</button>
		<a href={tweetHref} target="_blank" rel="noopener noreferrer" class="post-share-btn">x/twitter</a>
		<a href={mailHref} class="post-share-btn">email</a>
	</div>

	<footer class="post-footer">
		<hr class="post-hr" />

		<!-- Older / newer — keeps long-form readers moving, Substack-style -->
		{#if newer || older}
			<nav class="post-adjacent" aria-label="Adjacent posts">
				{#if newer}
					<a href={`/blog/${newer.slug}`} class="post-adjacent-link">
						<span class="post-adjacent-dir">&larr; Newer</span>
						<span class="post-adjacent-title">{newer.title}</span>
					</a>
				{:else}
					<span></span>
				{/if}
				{#if older}
					<a href={`/blog/${older.slug}`} class="post-adjacent-link post-adjacent-right">
						<span class="post-adjacent-dir">Older &rarr;</span>
						<span class="post-adjacent-title">{older.title}</span>
					</a>
				{/if}
			</nav>
		{/if}

		<!-- Subscribe — honest channels only: feeds + direct email -->
		<aside class="post-subscribe">
			<span class="post-subscribe-label">SUBSCRIBE</span>
			<p class="post-subscribe-text">
				New notes land in the feed the moment they're published.
			</p>
			<div class="post-subscribe-links">
				<a href="/feed.xml" class="post-subscribe-link">RSS</a>
				<a href="/feed.json" class="post-subscribe-link">JSON Feed</a>
				{#if profile.email}
					<a
						href={`mailto:${profile.email}?subject=${encodeURIComponent('Subscribe me to your notes')}`}
						class="post-subscribe-link">Email me &rarr;</a
					>
				{/if}
			</div>
		</aside>

		<div class="post-footer-links">
			<a href="/blog" class="post-footer-link">&larr; All notes</a>
			<a href="/" class="post-footer-link">Home</a>
		</div>
	</footer>
</article>

<style>
	.post-progress {
		position: fixed;
		top: 0;
		left: 0;
		right: 0;
		height: 2px;
		background: var(--color-accent);
		transform-origin: 0 50%;
		transform: scaleX(0);
		z-index: 200;
		pointer-events: none;
	}

	.post-container {
		max-width: 48rem;
		margin: 0 auto;
	}

	.post-featured-image {
		width: 100%;
		height: auto;
		border-radius: 6px;
		border: 1px solid var(--border-color-subtle);
		margin-bottom: var(--space-xl);
	}

	.post-header {
		margin-bottom: var(--space-xl);
		padding-bottom: var(--space-lg);
		border-bottom: 1px solid var(--border-color-subtle);
	}

	.post-back {
		display: inline-block;
		font-family: var(--font-mono);
		font-size: var(--font-size-2xs);
		color: var(--color-text-subtle);
		text-decoration: none;
		margin-bottom: var(--space-md);
		transition: color 0.15s ease;
	}
	.post-back:hover {
		color: var(--color-accent);
	}

	.post-meta {
		display: flex;
		align-items: center;
		gap: var(--space-sm);
		margin-top: var(--space-sm);
	}

	.post-author {
		font-family: var(--font-mono);
		font-size: var(--font-size-xs);
		color: var(--color-text-secondary);
	}

	/* Designed middot unit — matches the footer divider treatment. */
	.post-meta-sep {
		color: var(--color-text-muted);
		font-size: 1.15em;
		line-height: 1;
		font-weight: 700;
		user-select: none;
	}

	.post-date {
		font-family: var(--font-mono);
		font-size: var(--font-size-xs);
		color: var(--color-text-muted);
	}

	.post-read {
		font-family: var(--font-mono);
		font-size: var(--font-size-2xs);
		color: var(--color-text-subtle);
		padding: 1px 8px;
		border: 1px solid var(--border-color-subtle);
		border-radius: 999px;
	}

	.post-tags {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-xs);
		margin-top: var(--space-md);
	}

	.post-tag {
		font-family: var(--font-mono);
		font-size: var(--font-size-3xs);
		text-transform: uppercase;
		letter-spacing: 0.05em;
		color: var(--color-accent);
		background: var(--color-accent-subtle);
		padding: 2px 8px;
		border-radius: 3px;
	}

	.post-body {
		font-size: var(--font-size-sm);
		line-height: 1.7;
	}

	.post-body :global(h1) {
		font-size: var(--font-size-xl);
		font-weight: 600;
		letter-spacing: -0.025em;
		margin: var(--space-xl) 0 var(--space-sm);
	}
	.post-body :global(h2) {
		font-size: var(--font-size-lg);
		font-weight: 600;
		letter-spacing: -0.02em;
		margin: var(--space-lg) 0 var(--space-xs);
		/* anchored headings shouldn't hide under the fixed header on #jump */
		scroll-margin-top: var(--space-4xl);
	}
	.post-body :global(h3) {
		font-size: var(--font-size-base);
		font-weight: 600;
		margin: var(--space-md) 0 var(--space-xs);
		scroll-margin-top: var(--space-4xl);
	}
	.post-body :global(p) {
		margin: var(--space-md) 0;
	}
	.post-body :global(a) {
		color: var(--color-accent);
		text-decoration: underline;
		text-underline-offset: 2px;
	}
	.post-body :global(a:hover) {
		color: var(--color-accent-hover);
	}
	.post-body :global(blockquote) {
		border-left: 3px solid var(--color-accent);
		padding-left: var(--space-md);
		margin: var(--space-lg) 0;
		color: var(--color-text-secondary);
		font-style: italic;
	}
	.post-body :global(code) {
		font-family: var(--font-mono);
		font-size: 0.875em;
		background: var(--color-bg-alt);
		padding: 2px 6px;
		border-radius: 3px;
		border: 1px solid var(--border-color-subtle);
	}
	.post-body :global(pre) {
		font-family: var(--font-mono);
		font-size: var(--font-size-2xs);
		background: var(--color-bg-alt);
		border: 1px solid var(--border-color);
		border-radius: 8px;
		padding: var(--space-md);
		overflow-x: auto;
		margin: var(--space-lg) 0;
	}
	/* UnoCSS presetTypography decorates .prose inline code with literal
	   backtick pseudo-elements — our chip styling already signals "code",
	   so strip them for both sources. */
	.post-body :global(code::before),
	.post-body :global(code::after) {
		content: none;
	}
	/* Shiki (markdown code blocks) emits <pre class="shiki"> with inline
	   theme colors and its own <code> — neutralize the inline-code chrome
	   inside blocks so both sources' code blocks read the same. */
	.post-body :global(pre code) {
		background: transparent;
		border: none;
		padding: 0;
		font-size: inherit;
	}
	.post-body :global(img) {
		max-width: 100%;
		height: auto;
		border-radius: 6px;
		border: 1px solid var(--border-color-subtle);
		margin: var(--space-lg) 0;
	}
	.post-body :global(hr) {
		border: none;
		border-top: 1px solid var(--border-color-subtle);
		margin: var(--space-xl) 0;
	}
	.post-body :global(ul),
	.post-body :global(ol) {
		padding-left: var(--space-lg);
		margin: var(--space-md) 0;
	}
	.post-body :global(li) {
		margin: var(--space-xs) 0;
	}
	.post-body :global(table) {
		width: 100%;
		border-collapse: collapse;
		margin: var(--space-lg) 0;
		font-size: var(--font-size-xs);
	}
	.post-body :global(th),
	.post-body :global(td) {
		text-align: left;
		padding: var(--space-xs) var(--space-sm);
		border-bottom: 1px solid var(--border-color-subtle);
	}
	.post-body :global(th) {
		font-family: var(--font-mono);
		font-size: var(--font-size-2xs);
		text-transform: uppercase;
		letter-spacing: 0.05em;
		color: var(--color-text-muted);
	}

	.post-share {
		display: flex;
		align-items: center;
		gap: var(--space-sm);
		margin-top: var(--space-2xl);
	}
	.post-share-label {
		font-family: var(--font-mono);
		font-size: var(--font-size-2xs);
		color: var(--color-text-subtle);
		margin-right: var(--space-xs);
	}
	.post-share-btn {
		font-family: var(--font-mono);
		font-size: var(--font-size-2xs);
		color: var(--color-text-muted);
		background: transparent;
		border: 1px solid var(--border-color);
		border-radius: 999px;
		padding: 2px 10px;
		text-decoration: none;
		cursor: pointer;
		transition:
			color var(--duration-fast) var(--easing),
			border-color var(--duration-fast) var(--easing),
			transform var(--duration-fast) var(--easing-out);
	}
	.post-share-btn:hover {
		border-color: var(--color-accent);
		color: var(--color-accent);
	}
	.post-share-btn:active { transform: scale(0.96); }

	.post-footer {
		margin-top: var(--space-2xl);
	}

	.post-hr {
		border: none;
		border-top: 1px solid var(--border-color-subtle);
		margin-bottom: var(--space-lg);
	}

	.post-adjacent {
		display: flex;
		justify-content: space-between;
		gap: var(--space-lg);
		margin-bottom: var(--space-xl);
	}
	.post-adjacent-link {
		display: flex;
		flex-direction: column;
		gap: 2px;
		max-width: 45%;
		text-decoration: none;
	}
	.post-adjacent-right {
		text-align: right;
		margin-left: auto;
	}
	.post-adjacent-dir {
		font-family: var(--font-mono);
		font-size: var(--font-size-2xs);
		color: var(--color-text-subtle);
	}
	.post-adjacent-title {
		font-size: var(--font-size-xs);
		color: var(--color-text-secondary);
		transition: color 0.15s ease;
	}
	.post-adjacent-link:hover .post-adjacent-title {
		color: var(--color-accent);
	}

	.post-subscribe {
		border: 1px solid var(--border-color-subtle);
		border-radius: 8px;
		padding: var(--space-md) var(--space-lg);
		margin-bottom: var(--space-xl);
		background: color-mix(in oklab, var(--color-bg-alt) 60%, transparent);
	}
	.post-subscribe-label {
		font-family: var(--font-mono);
		font-size: var(--font-size-3xs);
		letter-spacing: 0.08em;
		color: var(--color-text-subtle);
	}
	.post-subscribe-text {
		font-size: var(--font-size-xs);
		color: var(--color-text-secondary);
		margin: var(--space-xs) 0 var(--space-sm);
	}
	.post-subscribe-links {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-md);
	}
	.post-subscribe-link {
		font-family: var(--font-mono);
		font-size: var(--font-size-2xs);
		color: var(--color-accent);
		text-decoration: none;
	}
	.post-subscribe-link:hover {
		text-decoration: underline;
	}

	.post-footer-links {
		display: flex;
		gap: var(--space-xl);
	}

	.post-footer-link {
		font-family: var(--font-mono);
		font-size: var(--font-size-2xs);
		color: var(--color-text-muted);
		text-decoration: none;
		transition: color 0.15s ease;
	}
	.post-footer-link:hover {
		color: var(--color-accent);
	}

	@media (max-width: 640px) {
		.post-adjacent {
			flex-direction: column;
		}
		.post-adjacent-link {
			max-width: 100%;
		}
		.post-adjacent-right {
			text-align: left;
			margin-left: 0;
		}
	}
</style>
