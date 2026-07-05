<script lang="ts">
	import ThemeSwitcher from './ThemeSwitcher.svelte';
	import FontSwitcher from './FontSwitcher.svelte';

	let { currentPath = '' }: { currentPath?: string } = $props();

	const route = $derived(currentPath && currentPath !== '/' ? currentPath : '/home');

	function openPalette() {
		if (typeof window !== 'undefined') {
			window.dispatchEvent(new CustomEvent('open-command-palette'));
		}
	}
</script>

<footer class="shell-footer">
	<!-- Left: attribution + live route -->
	<div class="cluster left">
		<span class="attribution">Made with <span class="heart">💙</span> in Bed-Stuy</span>
		<span class="divider" aria-hidden="true">·</span>
		<span class="route">{route}</span>
	</div>

	<!-- Right: command palette · status · theme · font -->
	<div class="cluster right">
		<!-- <button class="cmd-chip" onclick={openPalette} aria-label="Open command palette">
			<kbd>/</kbd><span class="cmd-label">for CMDs</span>
		</button> -->
		<!-- <span class="divider" aria-hidden="true">·</span> -->
		<span class="status">
			<span class="dot" aria-hidden="true"></span><span class="status-label">available</span>
		</span>
		<!-- <span class="divider" aria-hidden="true">·</span> -->
		<ThemeSwitcher />
		<FontSwitcher />
		<span class="byline">@2026 STÜSSY SENIK</span>
	</div>
</footer>

<style>
	.shell-footer {
		position: fixed;
		bottom: var(--space-sm);
		left: var(--space-sm);
		right: var(--space-sm);
		z-index: 100;
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: var(--space-md);
		padding: var(--space-sm) var(--space-md);
		font-family: var(--font-mono);
		font-size: var(--font-size-2xs);
		color: var(--color-text-muted);
		border: 1px solid var(--border-color);
		border-radius: var(--radius-sm);
		background: color-mix(in oklab, var(--color-surface) 92%, transparent);
		backdrop-filter: blur(12px);
		-webkit-backdrop-filter: blur(12px);
		box-shadow: var(--shadow-sm);
	}

	.cluster {
		display: flex;
		align-items: center;
		gap: var(--space-sm);
		min-width: 0;
	}
	.cluster.left { overflow: hidden; }

	.attribution {
		color: var(--color-text-secondary);
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}
	.heart { filter: hue-rotate(0deg); }

	/* The credit, moved to the right end by the switchers — keeps each side of
	   the footer short so neither reads as a long run of text. */
	.byline {
		color: var(--color-text-secondary);
		white-space: nowrap;
	}

	.route {
		color: var(--color-accent);
		white-space: nowrap;
	}

	/* The divider is a designed unit, not typographic debris: a true middot
	   bullet, optically sized and weighted so it reads as deliberate
	   punctuation between footer segments. */
	.divider {
		color: var(--color-text-muted);
		font-size: 1.15em;
		line-height: 1;
		font-weight: 700;
		user-select: none;
	}

	.cmd-chip {
		display: inline-flex;
		align-items: center;
		gap: var(--space-xs);
		background: transparent;
		border: none;
		padding: 0;
		font-family: var(--font-mono);
		font-size: var(--font-size-2xs);
		color: var(--color-text-muted);
		cursor: pointer;
		white-space: nowrap;
		transition: color 120ms linear;
	}
	.cmd-chip:hover { color: var(--color-text); }
	.cmd-chip:hover kbd { border-color: var(--border-color-strong); color: var(--color-text); }
	.cmd-chip kbd {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		min-width: 1.25em;
		padding: 0 0.25em;
		font-family: var(--font-mono);
		font-size: var(--font-size-2xs);
		line-height: 1.4;
		color: var(--color-text-secondary);
		border: 1px solid var(--border-color);
		border-radius: var(--radius-xs);
		transition:
			color var(--duration-fast) var(--easing),
			border-color var(--duration-fast) var(--easing),
			background-color var(--duration-fast) var(--easing);
	}

	.status {
		display: inline-flex;
		align-items: center;
		gap: var(--space-xs);
		white-space: nowrap;
	}
	/* Radar-ping dot: the ring expands while fading (box-shadow spread →
	   transparent) — GPU-friendly and far more legible than a 3px shimmer. */
	.dot {
		width: 6px;
		height: 6px;
		border-radius: 50%;
		background: var(--color-success);
		animation: ping 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
	}
	.status-label { color: var(--color-text-muted); }

	@keyframes ping {
		0% { box-shadow: 0 0 0 0 color-mix(in oklab, var(--color-success) 70%, transparent); }
		70%, 100% { box-shadow: 0 0 0 6px color-mix(in oklab, var(--color-success) 0%, transparent); }
	}

	/* Mobile: shed the attribution, keep route + controls so nothing overlaps */
	@media (max-width: 640px) {
		.attribution { font-size: 0; }
		.attribution .heart { font-size: var(--font-size-2xs); }
		.cmd-chip .cmd-label,
		.status-label,
		.byline { display: none; }
	}

	@media (prefers-reduced-motion: reduce) {
		.dot { animation: none; }
	}
</style>
