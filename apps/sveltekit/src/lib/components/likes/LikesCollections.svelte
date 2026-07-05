<script lang="ts">
	/**
	 * The collections under the "likes" umbrella, as quiet linked cards.
	 * Rendered identically by the /likes hub and the home #likes teaser — one
	 * component, one source (likesCollections) — so they cannot drift.
	 */
	import { likesCollections } from '$lib/data/likes';
</script>

<nav class="likes-collections" aria-label="Collections">
	{#each likesCollections as c (c.href)}
		<a class="likes-collection" href={c.href}>
			<span class="likes-collection__label">{c.label}</span>
			<span class="likes-collection__blurb">{c.blurb}</span>
		</a>
	{/each}
</nav>

<style>
	.likes-collections {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(10rem, 1fr));
		gap: var(--space-sm);
	}
	.likes-collection {
		display: flex;
		flex-direction: column;
		gap: var(--space-3xs);
		padding: var(--space-sm) var(--space-md);
		border: 1px solid var(--color-border);
		border-radius: var(--radius-sm);
		text-decoration: none;
		transition:
			border-color 0.2s ease,
			transform 0.2s ease;
	}
	@media (hover: hover) and (pointer: fine) {
		.likes-collection:hover {
			border-color: var(--color-accent);
			transform: translateY(-2px);
		}
	}
	.likes-collection__label {
		font-family: var(--font-mono, monospace);
		font-size: var(--font-size-xs);
		font-weight: 600;
		letter-spacing: 0.04em;
		color: var(--color-text);
	}
	.likes-collection__blurb {
		font-family: var(--font-mono, monospace);
		font-size: var(--font-size-3xs);
		color: var(--color-text-subtle);
	}
	@media (prefers-reduced-motion: reduce) {
		.likes-collection:hover {
			transform: none;
		}
	}
</style>
