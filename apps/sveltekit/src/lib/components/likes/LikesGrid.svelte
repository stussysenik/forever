<script lang="ts">
	// The disciplined modular grid: fixed column counts per breakpoint (2 / 3 / 4)
	// and a single uniform gutter from the tachyons spatial scale. Because every
	// LikeBox is the same square-plus-footer height, the columns stay flush — a
	// Müller-Brockmann grid, not a ragged masonry. Adding blocks on Are.na simply
	// fills the next cell; placement is "solved" by the system, never hand-tuned.
	import type { LikeBlock } from '$lib/arena/types';
	import LikeBox from './LikeBox.svelte';

	let { blocks }: { blocks: LikeBlock[] } = $props();
</script>

<div class="likes-grid">
	{#each blocks as block, i (block.id)}
		<LikeBox {block} index={i} />
	{/each}
</div>

<style>
	.likes-grid {
		display: grid;
		grid-template-columns: repeat(2, 1fr);
		gap: var(--space-md, 1rem);
	}
	@media (min-width: 640px) {
		.likes-grid {
			grid-template-columns: repeat(3, 1fr);
		}
	}
	@media (min-width: 1024px) {
		.likes-grid {
			grid-template-columns: repeat(4, 1fr);
			gap: var(--space-lg, 1.5rem);
		}
	}
</style>
