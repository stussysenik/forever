<script lang="ts">
	/**
	 * A shelf of cover art — books, films, anything 2:3. One component serves
	 * both densities: `size="md"` is the full /books treatment with margin
	 * notes, `size="sm"` is the home-page strip (smaller cells, no notes).
	 *
	 * Layout is UnoCSS utilities on the Tachyons scale this project ports
	 * (see uno.config.ts); the scoped styles below carry only what utilities
	 * can't: the hover lift gated to real pointers, reduced-motion handling,
	 * and the typographic spine that stands in for a missing cover file —
	 * so a freshly added title renders respectably before fetch-covers runs.
	 *
	 * Educational note — the grid line: `repeat(auto-fill, minmax(Xrem, 1fr))`
	 * is the whole responsive system. No breakpoints: the browser fits as many
	 * X-wide columns as the container allows and stretches them equally.
	 */
	import type { LibraryItem } from '$lib/data/library';
	import { coverPath } from '$lib/data/library';

	let {
		items,
		size = 'md'
	}: {
		items: LibraryItem[];
		size?: 'sm' | 'md';
	} = $props();
</script>

<ul
	class="cover-grid grid list-none pa0 ma0 gap-md"
	class:cover-grid--sm={size === 'sm'}
	style:--cell={size === 'sm' ? '5.5rem' : '8rem'}
>
	{#each items as item (item.title)}
		<li class="flex flex-col gap-xs min-w-0">
			<figure class="cover ma0 relative overflow-hidden rounded-sm border border-border">
				<img
					src={coverPath(item)}
					alt="{item.title} — {item.by}"
					loading="lazy"
					decoding="async"
					class="block w-full h-full object-cover"
					onerror={(e) => (e.currentTarget as HTMLImageElement).parentElement?.classList.add('cover--spine')}
				/>
				<!-- Spine fallback: shown via .cover--spine when the image 404s. -->
				<figcaption class="spine absolute inset-0 flex flex-col justify-between pa2">
					<span class="font-display text-2xs font-600 leading-snug">{item.title}</span>
					<span class="font-mono text-3xs text-muted">{item.by}</span>
				</figcaption>
			</figure>
			<p class="ma0 font-mono text-2xs font-500 text-text leading-snug">{item.title}</p>
			<p class="ma0 font-mono text-3xs text-subtle leading-snug">
				{item.by}{#if item.year}&nbsp;· {item.year}{/if}
			</p>
			{#if item.note && size === 'md'}
				<p class="note ma0 font-mono text-3xs text-muted leading-snug">— {item.note}</p>
			{/if}
		</li>
	{/each}
</ul>

<style>
	.cover-grid {
		grid-template-columns: repeat(auto-fill, minmax(var(--cell), 1fr));
	}

	.cover {
		aspect-ratio: 2 / 3;
		background: var(--color-bg-alt);
		box-shadow: var(--shadow-sm, 0 1px 2px rgb(0 0 0 / 0.06));
		transition:
			transform var(--duration-fast) var(--easing-out),
			box-shadow var(--duration-fast) var(--easing-out);
	}
	/* Lift on hover — pointer devices only, and never under reduced motion. */
	@media (hover: hover) and (pointer: fine) {
		li:hover .cover {
			transform: translateY(-2px);
			box-shadow: var(--shadow-md, 0 4px 12px rgb(0 0 0 / 0.12));
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.cover {
			transition: box-shadow var(--duration-fast) var(--easing-out);
		}
		li:hover .cover {
			transform: none;
		}
	}

	/* The typographic spine: hidden while the real cover is present, revealed
	   by the img error handler. A quiet paper gradient + hairline keeps it
	   shelf-worthy rather than broken-image sad. */
	.spine {
		visibility: hidden;
		background:
			linear-gradient(160deg, var(--color-bg-alt), var(--color-bg) 60%),
			var(--color-bg-alt);
	}
	.spine::before {
		content: '';
		position: absolute;
		inset: 0 auto 0 6px;
		width: 1px;
		background: var(--border-color);
	}
	:global(.cover--spine) .spine {
		visibility: visible;
	}
	:global(.cover--spine) img {
		display: none;
	}

	.note {
		display: -webkit-box;
		-webkit-line-clamp: 2;
		line-clamp: 2;
		-webkit-box-orient: vertical;
		overflow: hidden;
	}
</style>
