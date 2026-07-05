<script lang="ts">
	/**
	 * The experiments under the "experiments" umbrella, as quiet linked cards.
	 * Rendered identically by the /experiments index and the home #experiments
	 * teaser — one component, one source (experiments) — so they cannot drift.
	 * Mirror of LikesCollections: same card language, one-liner per entry.
	 */
	import { experiments } from '$lib/data/experiments';

	// A thing with no href isn't ready yet — render it as text, never a link.
	const isLive = (href?: string): href is string => typeof href === 'string';
</script>

<nav class="experiment-list" aria-label="Experiments">
	{#each experiments as e (e.label)}
		{#if isLive(e.href)}
			<a class="experiment" href={e.href}>
				<span class="experiment__label">{e.label}</span>
				<span class="experiment__blurb">{e.blurb}</span>
			</a>
		{:else}
			<div class="experiment experiment--soon" aria-disabled="true">
				<span class="experiment__label">{e.label} <span class="experiment__tag">soon</span></span>
				<span class="experiment__blurb">{e.blurb}</span>
			</div>
		{/if}
	{/each}
</nav>

<style>
	.experiment-list {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr));
		gap: var(--space-sm);
	}
	.experiment {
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
		a.experiment:hover {
			border-color: var(--color-accent);
			transform: translateY(-2px);
		}
	}
	.experiment--soon {
		opacity: 0.55;
		cursor: default;
	}
	.experiment__label {
		font-family: var(--font-mono, monospace);
		font-size: var(--font-size-xs);
		font-weight: 600;
		letter-spacing: 0.04em;
		color: var(--color-text);
	}
	.experiment__tag {
		font-weight: 500;
		font-size: var(--font-size-2xs);
		letter-spacing: 0.02em;
		color: var(--color-text-subtle);
		text-transform: lowercase;
	}
	.experiment__blurb {
		font-family: var(--font-mono, monospace);
		font-size: var(--font-size-2xs);
		line-height: var(--line-height-snug);
		color: var(--color-text-muted);
	}
</style>
