<script lang="ts">
	import ThemeSwitcher from '$lib/ui/ThemeSwitcher.svelte';
</script>

<svelte:head>
	<title>forever · ThemeSwitcher proof slice</title>
	<meta
		name="description"
		content="OpenSpec 002 Phase 1 proof: a Lit <x-theme-switcher> driving an xstate machine via a reactive controller, reading tokens across the Shadow DOM boundary, under real SvelteKit SSR."
	/>
</svelte:head>

<main>
	<header>
		<p class="eyebrow">forever · proof slice</p>
		<h1>ThemeSwitcher across the boundary</h1>
		<p class="lede">
			This page is server-rendered by SvelteKit. The control on the right is a Lit
			<code>&lt;x-theme-switcher&gt;</code> from
			<code>@forever/ui-lit</code>, driving the real <code>theme.ts</code> xstate machine
			through a reactive controller — no <code>@xstate/svelte</code>. Toggling it flips
			<code>data-theme</code> on <code>:root</code>; the change crosses back into the
			component's shadow root and re-paints its icon from <code>--color-*</code> tokens.
		</p>
		<!-- Toggle lives in a token-styled chip so propagation is visible on it too. -->
		<div class="switch">
			<span class="switch__label">theme</span>
			<ThemeSwitcher />
		</div>
	</header>

	<section class="grid">
		<article class="card">
			<h2>Surface</h2>
			<p>
				This card paints from <code>--color-surface</code>,
				<code>--color-text</code>, and <code>--border-color</code>. Toggle the theme and
				it repaints — proof the tokens are the live contract, not baked values.
			</p>
			<button class="accent">--color-accent</button>
		</article>

		<article class="card alt">
			<h2>Light-DOM content</h2>
			<p>
				All of this text is real server-rendered HTML (light DOM). Only the switcher's
				chrome upgrades on the client — content never FOUCs.
			</p>
			<span class="chip">SSR-safe</span>
		</article>
	</section>
</main>

<style>
	main {
		max-width: 64rem;
		margin: 0 auto;
		display: flex;
		flex-direction: column;
		gap: var(--space-3xl);
	}
	.eyebrow {
		font-family: var(--font-mono);
		font-size: var(--font-size-2xs);
		letter-spacing: var(--letter-spacing-widest);
		text-transform: uppercase;
		color: var(--color-text-subtle);
		margin: 0 0 var(--space-sm);
	}
	h1 {
		font-size: var(--font-size-3xl);
		letter-spacing: var(--letter-spacing-tight);
		line-height: var(--line-height-tight);
		margin: 0 0 var(--space-md);
	}
	.lede {
		max-width: 60ch;
		font-size: var(--font-size-base);
		line-height: var(--line-height-relaxed);
		color: var(--color-text-secondary);
		margin: 0;
	}
	code {
		font-family: var(--font-mono);
		font-size: 0.85em;
		color: var(--color-accent);
	}
	.switch {
		margin-top: var(--space-xl);
		display: inline-flex;
		align-items: center;
		gap: var(--space-sm);
		padding: var(--space-xs) var(--space-md);
		border: var(--border-width) solid var(--border-color);
		border-radius: var(--radius-md);
		background: var(--color-surface);
		box-shadow: var(--shadow-sm);
		width: fit-content;
	}
	.switch__label {
		font-family: var(--font-mono);
		font-size: var(--font-size-2xs);
		letter-spacing: var(--letter-spacing-wider);
		text-transform: uppercase;
		color: var(--color-text-muted);
	}
	.grid {
		display: grid;
		grid-template-columns: 1fr;
		gap: var(--space-xl);
	}
	@media (min-width: 40rem) {
		.grid {
			grid-template-columns: repeat(2, 1fr);
		}
	}
	.card {
		padding: var(--space-xl);
		border: var(--border-width) solid var(--border-color);
		border-radius: var(--radius-lg);
		background: var(--color-surface);
		box-shadow: var(--shadow-md);
	}
	.card.alt {
		background: var(--color-bg-alt);
	}
	.card h2 {
		font-size: var(--font-size-lg);
		margin: 0 0 var(--space-sm);
	}
	.card p {
		font-size: var(--font-size-sm);
		line-height: var(--line-height-relaxed);
		color: var(--color-text-secondary);
		margin: 0 0 var(--space-md);
	}
	.accent {
		font-family: var(--font-mono);
		font-size: var(--font-size-xs);
		padding: var(--space-sm) var(--space-md);
		border: none;
		border-radius: var(--radius-sm);
		background: var(--color-accent);
		color: var(--color-bg);
		cursor: pointer;
		transition: background var(--duration-fast) var(--easing);
	}
	.accent:hover {
		background: var(--color-accent-hover);
	}
	.chip {
		display: inline-block;
		font-family: var(--font-mono);
		font-size: var(--font-size-2xs);
		letter-spacing: var(--letter-spacing-wide);
		padding: var(--space-2xs) var(--space-sm);
		border-radius: var(--radius-sm);
		background: var(--color-accent-subtle);
		color: var(--color-accent);
	}
</style>
