<script lang="ts">
	import { heading, text, label } from '$lib/styles/typography';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	// Already merged (Sanity + markdown) and date-sorted by the server load —
	// every card here renders from the same BlogPostMeta shape regardless of source.
	let notes = $derived(data.posts || []);

	let allTags = $derived(
		Array.from(new Set(notes.flatMap((note) => note.tags || []))).sort()
	);

	let activeTag = $state<string | null>(null);

	function toggleTag(tag: string) {
		activeTag = activeTag === tag ? null : tag;
	}

	let filteredNotes = $derived(
		activeTag ? notes.filter((note) => (note.tags || []).includes(activeTag!)) : notes
	);

	function formatDate(dateStr: string): string {
		return new Date(dateStr).toLocaleDateString('en-US', {
			year: 'numeric',
			month: 'short',
			day: 'numeric',
		});
	}
</script>

<svelte:head>
	<title>Notes | Portfolio Forever</title>
	<meta name="description" content="Atomic notes on WebGPU, graphics programming, creative technology, and design engineering." />
	<link rel="alternate" type="application/rss+xml" title="RSS Feed" href="/feed.xml" />
	<link rel="alternate" type="application/json" title="JSON Feed" href="/feed.json" />
</svelte:head>

<article class="blog-container">
	<header class="blog-header">
		<h1 class={heading({ level: 'page' })}>Notes</h1>
		<div class="blog-meta-row">
			<span class={label({ size: 'xs', color: 'muted' })}>{filteredNotes.length} entries</span>
			<span class="blog-source-link">
				Powered by
				<a href="https://github.com/stussysenik/portfolio-forever" target="_blank" rel="noopener noreferrer" class="blog-source-a">
					Sanity CMS + Markdown &rarr;
				</a>
			</span>
		</div>

		{#if allTags.length > 0}
			<div class="blog-tag-bar">
				<button onclick={() => activeTag = null} class="blog-tag-btn" class:blog-tag-active={!activeTag}>all</button>
				{#each allTags as tag}
					<button onclick={() => toggleTag(tag)} class="blog-tag-btn" class:blog-tag-active={activeTag === tag}>{tag}</button>
				{/each}
			</div>
		{/if}
	</header>

	<div class="blog-list">
		{#each filteredNotes as note}
			<article class="blog-card">
				<a href={`/blog/${note.slug}`} class="blog-card-link">
					<div class="blog-card-body">
						<h2 class="blog-card-title">{note.title}</h2>
						{#if note.excerpt}
							<p class="blog-card-excerpt">{note.excerpt}</p>
						{/if}
					</div>
					<div class="blog-card-meta">
						<time class="blog-card-date" datetime={note.publishedAt}>
							{formatDate(note.publishedAt)}
						</time>
						<span class="blog-card-read">{note.readTime} min read</span>
						{#if note.tags && note.tags.length > 0}
							<div class="blog-card-tags">
								{#each note.tags.slice(0, 3) as tag}
									<span class="blog-card-tag">{tag}</span>
								{/each}
								{#if note.tags.length > 3}
									<span class="blog-card-tag-more">+{note.tags.length - 3}</span>
								{/if}
							</div>
						{/if}
					</div>
				</a>
			</article>
		{/each}

		{#if filteredNotes.length === 0}
			<div class="blog-empty">
				<p class={text({ size: 'sm', color: 'muted' })}>No posts with this tag yet. Check back soon.</p>
			</div>
		{/if}
	</div>
</article>

<style>
	.blog-container {
		max-width: 48rem;
	}

	.blog-header {
		margin-bottom: var(--space-2xl);
	}

	.blog-meta-row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		margin-top: var(--space-xs);
	}

	.blog-source-link {
		font-family: var(--font-mono);
		font-size: var(--font-size-3xs);
		color: var(--color-text-subtle);
	}
	.blog-source-a {
		color: var(--color-accent);
		text-decoration: none;
	}
	.blog-source-a:hover {
		text-decoration: underline;
	}

	.blog-tag-bar {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-xs);
		margin-top: var(--space-lg);
	}

	.blog-tag-btn {
		font-family: var(--font-mono);
		font-size: var(--font-size-3xs);
		padding: 2px 10px;
		border-radius: 3px;
		border: 1px solid var(--border-color);
		background: transparent;
		color: var(--color-text-muted);
		cursor: pointer;
		transition:
			color var(--duration-fast) var(--easing),
			border-color var(--duration-fast) var(--easing),
			background-color var(--duration-fast) var(--easing),
			transform var(--duration-fast) var(--easing-out);
	}
	.blog-tag-btn:active { transform: scale(0.96); }
	.blog-tag-btn:hover {
		border-color: var(--color-accent);
		color: var(--color-text);
	}
	.blog-tag-active {
		background: var(--color-accent);
		color: white;
		border-color: var(--color-accent);
	}

	.blog-list {
		display: flex;
		flex-direction: column;
		gap: var(--space-md);
	}

	.blog-card {
		border-bottom: 1px solid var(--border-color-subtle);
		transition: border-color 0.15s ease;
	}
	.blog-card:hover {
		border-bottom-color: var(--color-accent);
	}

	.blog-card-link {
		text-decoration: none;
		color: inherit;
		display: block;
		padding: var(--space-lg) 0;
		transition: transform 0.2s ease;
	}
	.blog-card-link:hover {
		transform: translateX(4px);
	}

	.blog-card-body {
		margin-bottom: var(--space-sm);
	}

	.blog-card-title {
		font-size: var(--font-size-base);
		font-weight: 500;
		color: var(--color-text);
		line-height: 1.4;
		margin: 0;
		transition: color 0.15s ease;
	}
	.blog-card-link:hover .blog-card-title {
		color: var(--color-accent);
	}

	.blog-card-excerpt {
		font-size: var(--font-size-sm);
		color: var(--color-text-secondary);
		line-height: 1.55;
		margin: var(--space-xs) 0 0;
		display: -webkit-box;
		-webkit-line-clamp: 2;
		-webkit-box-orient: vertical;
		overflow: hidden;
	}

	.blog-card-meta {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--space-sm);
	}

	.blog-card-date {
		font-family: var(--font-mono);
		font-size: var(--font-size-2xs);
		color: var(--color-text-muted);
	}

	.blog-card-read {
		font-family: var(--font-mono);
		font-size: var(--font-size-3xs);
		color: var(--color-text-subtle);
	}

	.blog-card-tags {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-xs);
		margin-left: auto;
	}
	.blog-card-tag {
		font-family: var(--font-mono);
		font-size: var(--font-size-3xs);
		color: var(--color-accent);
		background: var(--color-accent-subtle);
		padding: 1px 6px;
		border-radius: 2px;
	}
	.blog-card-tag-more {
		font-family: var(--font-mono);
		font-size: var(--font-size-3xs);
		color: var(--color-text-subtle);
	}

	.blog-empty {
		padding: var(--space-2xl) 0;
		text-align: center;
	}
</style>
