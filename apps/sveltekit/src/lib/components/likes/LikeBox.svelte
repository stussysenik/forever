<script lang="ts">
	// One box = one Are.na block, rendered with identical chrome regardless of
	// type. The discipline of the system lives here: every kind (image, link,
	// video, note, file) gets the same square footprint, the same hairline
	// border, the same mono type-tag, and the same footer slot. Only the
	// *content* of the square changes. That uniformity is what lets the board
	// "solve placement" — whatever you add on Are.na drops into an identical cell.
	import type { LikeBlock } from '$lib/arena/types';

	let { block, index = 0 }: { block: LikeBlock; index?: number } = $props();

	// Mono micro-caps tag shown on every box — the block's "kind" made legible.
	const TAG: Record<LikeBlock['kind'], string> = {
		image: 'IMAGE',
		link: 'LINK',
		embed: 'EMBED',
		text: 'NOTE',
		attachment: 'FILE'
	};
	const tag = $derived(block.isVideo ? 'VIDEO' : TAG[block.kind]);

	// A box is a link when it points somewhere useful; a pure note is inert.
	const isLink = $derived(Boolean(block.href) && block.kind !== 'text');

	// Stagger the entrance so the grid assembles with a calm cascade rather than
	// popping in all at once. Capped so a large board never feels slow.
	const delay = $derived(Math.min(index, 24) * 35);
</script>

<svelte:element
	this={isLink ? 'a' : 'div'}
	href={isLink ? block.href : undefined}
	target={isLink ? '_blank' : undefined}
	rel={isLink ? 'noopener noreferrer' : undefined}
	class="like-box"
	class:is-link={isLink}
	style="--delay:{delay}ms"
	title={block.title ?? undefined}
>
	<span class="box-tag font-mono">{tag}</span>

	{#if block.image}
		<!-- Image / link-preview / video-thumb / file-thumb: square, cover-cropped -->
		<div class="box-media">
			<img
				src={block.image.src}
				srcset={block.image.src2x ? `${block.image.src} 1x, ${block.image.src2x} 2x` : undefined}
				alt={block.image.alt ?? block.title ?? ''}
				loading="lazy"
				decoding="async"
			/>
			{#if block.isVideo}
				<span class="box-play" aria-hidden="true">▶</span>
			{/if}
		</div>
	{:else}
		<!-- No image: a typographic panel. Notes read as quotes; links show host. -->
		<div class="box-panel" class:is-note={block.kind === 'text'}>
			{#if block.kind === 'text' && block.text}
				<p class="box-quote">{block.text}</p>
			{:else if block.title}
				<p class="box-headline">{block.title}</p>
			{:else}
				<p class="box-quote box-quote--dim">{block.domain ?? 'are.na'}</p>
			{/if}
		</div>
	{/if}

	<div class="box-foot">
		{#if block.title && !(block.kind === 'text' && !block.image)}
			<span class="box-title">{block.title}</span>
		{/if}
		{#if block.domain}
			<span class="box-domain font-mono">{block.domain}{isLink ? ' ↗' : ''}</span>
		{/if}
	</div>
</svelte:element>

<style>
	.like-box {
		position: relative;
		display: flex;
		flex-direction: column;
		background: var(--color-surface, oklch(1 0 0));
		border: 1px solid var(--color-border, oklch(0.91 0.002 80));
		border-radius: 4px;
		overflow: hidden;
		text-decoration: none;
		color: inherit;
		/* Essentialist entrance: a small, single fade-up. No bounce, no blur. */
		opacity: 0;
		transform: translateY(8px);
		animation: box-in 0.5s cubic-bezier(0.4, 0, 0.2, 1) forwards;
		animation-delay: var(--delay, 0ms);
		transition:
			border-color 0.2s ease,
			transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
	}
	.like-box.is-link:hover {
		border-color: var(--color-border-strong, oklch(0.67 0.005 285));
		transform: translateY(-2px);
	}

	@keyframes box-in {
		to {
			opacity: 1;
			transform: translateY(0);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.like-box {
			animation: none;
			opacity: 1;
			transform: none;
		}
		.like-box.is-link:hover {
			transform: none;
		}
	}

	/* ---- Type tag: same position on every box ---- */
	.box-tag {
		position: absolute;
		top: 0;
		left: 0;
		z-index: 2;
		padding: 3px 6px;
		font-size: 0.5rem;
		font-weight: 500;
		letter-spacing: 0.12em;
		color: var(--color-text);
		background: color-mix(in oklch, var(--color-surface, white) 82%, transparent);
		backdrop-filter: blur(4px);
		border-bottom-right-radius: 4px;
		pointer-events: none;
	}

	/* ---- Square media ---- */
	.box-media {
		position: relative;
		aspect-ratio: 1 / 1;
		background: var(--color-bg-alt, oklch(0.97 0.002 80));
		overflow: hidden;
	}
	.box-media img {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		object-fit: cover;
		transition: transform 0.5s cubic-bezier(0.4, 0, 0.2, 1);
	}
	.like-box.is-link:hover .box-media img {
		transform: scale(1.04);
	}
	.box-play {
		position: absolute;
		inset: 0;
		display: grid;
		place-items: center;
		font-size: 1.1rem;
		color: white;
		text-shadow: 0 1px 8px rgba(0, 0, 0, 0.55);
		background: radial-gradient(circle at center, rgba(0, 0, 0, 0.28), transparent 62%);
	}

	/* ---- Typographic panel (no image) — same square footprint ---- */
	.box-panel {
		aspect-ratio: 1 / 1;
		display: flex;
		align-items: center;
		padding: var(--space-md, 1rem);
		background: var(--color-bg-alt, oklch(0.97 0.002 80));
	}
	.box-panel.is-note {
		background: var(--color-surface, white);
	}
	.box-quote {
		font-family: var(--font-serif, Georgia, serif);
		font-size: var(--font-size-sm);
		line-height: 1.45;
		color: var(--color-text-secondary);
		/* Clamp long notes so the box stays a disciplined square. */
		display: -webkit-box;
		-webkit-line-clamp: 6;
		line-clamp: 6;
		-webkit-box-orient: vertical;
		overflow: hidden;
	}
	.box-quote--dim {
		color: var(--color-text-subtle);
	}
	.box-headline {
		font-size: var(--font-size-sm);
		font-weight: 500;
		line-height: 1.3;
		color: var(--color-text);
		display: -webkit-box;
		-webkit-line-clamp: 5;
		line-clamp: 5;
		-webkit-box-orient: vertical;
		overflow: hidden;
	}

	/* ---- Footer: fixed two-line slot keeps every box the same height ---- */
	.box-foot {
		display: flex;
		flex-direction: column;
		gap: 2px;
		padding: var(--space-sm, 0.5rem);
		min-height: 2.75rem;
	}
	.box-foot:empty {
		display: none;
	}
	.box-title {
		font-size: var(--font-size-xs);
		font-weight: 500;
		line-height: 1.25;
		color: var(--color-text);
		display: -webkit-box;
		-webkit-line-clamp: 1;
		line-clamp: 1;
		-webkit-box-orient: vertical;
		overflow: hidden;
	}
	.box-domain {
		font-size: 0.5625rem;
		letter-spacing: 0.04em;
		color: var(--color-text-subtle);
	}
</style>
