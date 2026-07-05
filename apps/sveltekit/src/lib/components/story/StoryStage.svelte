<script lang="ts">
	/**
	 * Renders ONE story entry: a kicker/title header followed by its blocks,
	 * each block dispatched by `kind`. Adding a media type is a new `{:else if}`
	 * branch here plus a new variant in story/types.ts — nothing else changes.
	 */
	import type { StoryEntry } from '$lib/story/types';
	import { reveal } from '$lib/story/reveal';

	let { entry }: { entry: StoryEntry } = $props();

	const dateLabel = $derived(
		entry.date
			? new Date(entry.date).toLocaleDateString('en-US', {
					year: 'numeric',
					month: 'short',
					day: 'numeric'
				})
			: ''
	);
</script>

<section id={entry.id} class="story-entry" use:reveal>
	<header class="story-entry__head">
		{#if entry.kicker}<span class="story-entry__kicker">{entry.kicker}</span>{/if}
		<h2 class="story-entry__title">{entry.title}</h2>
		{#if dateLabel}<time class="story-entry__date" datetime={entry.date}>{dateLabel}</time>{/if}
	</header>

	<div class="story-entry__blocks">
		{#each entry.blocks as block, i (i)}
			{#if block.kind === 'text'}
				<p class="story-block story-block--text">{block.value}</p>
			{:else if block.kind === 'image'}
				<figure class="story-block story-block--media">
					<img src={block.src} alt={block.alt} loading="lazy" decoding="async" />
					{#if block.caption}<figcaption>{block.caption}</figcaption>{/if}
				</figure>
			{:else if block.kind === 'video'}
				<figure class="story-block story-block--media">
					<!-- svelte-ignore a11y_media_has_caption -->
					<video src={block.src} poster={block.poster} controls playsinline></video>
					{#if block.caption}<figcaption>{block.caption}</figcaption>{/if}
				</figure>
			{:else if block.kind === 'embed'}
				<figure class="story-block story-block--media">
					<!-- Authored, trusted markup only. -->
					{@html block.html}
					{#if block.caption}<figcaption>{block.caption}</figcaption>{/if}
				</figure>
			{:else if block.kind === 'doc' && block.component}
				{@const Doc = block.component}
				<div class="story-block story-block--doc prose">
					<Doc />
				</div>
			{/if}
		{/each}
	</div>
</section>

<style>
	.story-entry {
		max-width: 46rem;
		margin-inline: auto;
		padding-block: var(--space-3xl, 6rem);
		/* Reveal-on-scroll start state; .in-view (added by use:reveal) lands it. */
		opacity: 0;
		transform: translateY(24px);
		transition:
			opacity 0.7s var(--easing-out, ease-out),
			transform 0.7s var(--easing-out, ease-out);
	}
	:global(.story-entry.in-view) {
		opacity: 1;
		transform: none;
	}

	.story-entry__head {
		margin-bottom: var(--space-xl, 2rem);
	}
	.story-entry__kicker {
		display: block;
		font-family: var(--font-mono, monospace);
		font-size: var(--font-size-3xs);
		letter-spacing: 0.14em;
		color: var(--color-accent);
		margin-bottom: var(--space-xs);
	}
	.story-entry__title {
		font-family: var(--font-display, var(--font-mono, sans-serif));
		font-size: clamp(1.5rem, 1.1rem + 2.2vw, 2.6rem);
		line-height: 1.1;
		color: var(--color-text);
		margin: 0;
	}
	.story-entry__date {
		display: block;
		margin-top: var(--space-sm);
		font-family: var(--font-mono, monospace);
		font-size: var(--font-size-2xs);
		color: var(--color-text-subtle);
	}

	.story-entry__blocks {
		display: flex;
		flex-direction: column;
		gap: var(--space-lg, 1.5rem);
	}
	.story-block--text {
		font-size: var(--font-size-md, 1.0625rem);
		line-height: 1.7;
		color: var(--color-text-secondary, var(--color-text));
		margin: 0;
	}
	.story-block--media img,
	.story-block--media video {
		width: 100%;
		height: auto;
		border-radius: var(--radius-sm);
		display: block;
	}
	.story-block--media figcaption {
		margin-top: var(--space-xs);
		font-family: var(--font-mono, monospace);
		font-size: var(--font-size-3xs);
		color: var(--color-text-subtle);
	}

	@media (prefers-reduced-motion: reduce) {
		.story-entry {
			opacity: 1;
			transform: none;
			transition: none;
		}
	}
</style>
