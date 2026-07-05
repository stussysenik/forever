<script lang="ts">
	/**
	 * A wall of photographs. One component, three densities — `sm` for the home
	 * teaser strip, `md` for the full /likes/photos page, and `lg` for a big,
	 * centered single-column gallery (the home feed's "photographer" treatment) —
	 * so every surface renders from the same markup and can't drift.
	 *
	 * For `sm`/`md` the grid line does the responsive work with zero breakpoints:
	 * `repeat(auto-fill, minmax(var(--cell), 1fr))` fits as many cells as the
	 * container allows and stretches them equally. `lg` overrides that to a single
	 * full-width column with generous spacing. Frames are landscape (3:2, the
	 * Ricoh GR's native ratio); images lazy-load so a heavy wall stays cheap.
	 */
	import type { Photo } from '$lib/data/photos';

	let {
		items,
		size = 'md'
	}: {
		items: Photo[];
		size?: 'sm' | 'md' | 'lg';
	} = $props();
</script>

<ul
	class="photo-grid grid list-none pa0 ma0 gap-sm"
	class:is-lg={size === 'lg'}
	style:--cell={size === 'sm' ? '8rem' : '13rem'}
>
	{#each items as photo (photo.src)}
		<li class="ma0 min-w-0">
			<figure class="frame ma0 relative overflow-hidden rounded-sm border border-border">
				<img
					src={photo.src}
					alt={photo.alt}
					loading="lazy"
					decoding="async"
					class="block w-full h-full object-cover"
				/>
			</figure>
		</li>
	{/each}
</ul>

<style>
	.photo-grid {
		grid-template-columns: repeat(auto-fill, minmax(var(--cell), 1fr));
	}
	/* Big single-column gallery: one photo per row, full width within a centered
	   column, with room to breathe — reads like a photographer's index page. */
	.photo-grid.is-lg {
		grid-template-columns: 1fr;
		max-width: 860px;
		margin-inline: auto;
		gap: var(--space-2xl);
	}
	.photo-grid.is-lg .frame {
		border-radius: var(--radius-md);
		box-shadow: var(--shadow-md, 0 4px 12px rgb(0 0 0 / 0.1));
	}
	.frame {
		aspect-ratio: 3 / 2;
		background: var(--color-bg-alt);
		box-shadow: var(--shadow-sm, 0 1px 2px rgb(0 0 0 / 0.06));
		transition:
			transform var(--duration-fast) var(--easing-out),
			box-shadow var(--duration-fast) var(--easing-out);
	}
	@media (hover: hover) and (pointer: fine) {
		li:hover .frame {
			transform: translateY(-2px);
			box-shadow: var(--shadow-md, 0 4px 12px rgb(0 0 0 / 0.12));
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.frame {
			transition: box-shadow var(--duration-fast) var(--easing-out);
		}
		li:hover .frame {
			transform: none;
		}
	}
</style>
