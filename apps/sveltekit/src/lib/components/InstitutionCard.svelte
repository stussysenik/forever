<script lang="ts">
	// An institution name that links out and previews itself on hover/focus/tap —
	// so a reader never has to leave the page to look a school up, and never has
	// to guess that the name is clickable. One component, used by both the home
	// CV section and the /cv page, so the two surfaces stay identical.
	let {
		organization,
		location = '',
		url = '',
		wikipedia = ''
	}: {
		organization: string;
		location?: string;
		url?: string;
		wikipedia?: string;
	} = $props();

	// `open` drives touch/tap (where there's no hover); desktop uses :hover and
	// keyboard uses :focus-within. All three reveal the same card.
	let open = $state(false);
	let root: HTMLElement;

	// The institution's favicon as a lightweight stand-in for its logo: Google's
	// service returns a 128px mark for any domain — no API key, no build step,
	// browser-cached — and it's derived from the official URL, so there's nothing
	// extra to keep in sync.
	const domain = $derived(url ? new URL(url).hostname.replace(/^www\./, '') : '');
	const logo = $derived(domain ? `https://www.google.com/s2/favicons?domain=${domain}&sz=128` : '');

	function onWindowPointer(e: Event) {
		if (open && root && !root.contains(e.target as Node)) open = false;
	}
</script>

<svelte:window onpointerdown={onWindowPointer} />

<span class="inst" class:open bind:this={root}>
	<button type="button" class="inst-trigger" aria-expanded={open} onclick={() => (open = !open)}>
		{organization}
	</button>
	<span class="inst-card" role="dialog" aria-label={organization}>
		{#if logo}
			<img class="inst-logo" src={logo} alt="" width="36" height="36" loading="lazy" />
		{/if}
		<span class="inst-body">
			<span class="inst-name">{organization}</span>
			{#if location}<span class="inst-loc">{location}</span>{/if}
			<span class="inst-links">
				{#if url}<a href={url} target="_blank" rel="noopener noreferrer">website&nbsp;↗</a>{/if}
				{#if wikipedia}<a href={wikipedia} target="_blank" rel="noopener noreferrer">wikipedia&nbsp;↗</a>{/if}
			</span>
		</span>
	</span>
</span>

<style>
	.inst {
		position: relative;
		display: inline-block;
	}
	/* The name reads as the muted mono organisation line it replaces, with a
	   dotted underline as the only hint that it does something. */
	.inst-trigger {
		font-family: var(--font-mono);
		font-size: var(--font-size-xs);
		color: var(--color-text-muted, var(--color-text-secondary));
		background: none;
		border: none;
		padding: 0;
		margin: 0;
		text-align: left;
		cursor: pointer;
		text-decoration: underline dotted;
		text-underline-offset: 3px;
		text-decoration-color: var(--border-color);
		transition: color 0.15s, text-decoration-color 0.15s;
	}
	.inst-trigger:hover,
	.inst-trigger:focus-visible {
		color: var(--color-accent);
		text-decoration-color: var(--color-accent);
		outline: none;
	}

	.inst-card {
		position: absolute;
		left: 0;
		top: calc(100% + var(--space-2xs));
		z-index: 20;
		display: flex;
		align-items: center;
		gap: var(--space-sm);
		width: max-content;
		max-width: min(86vw, 30ch);
		padding: var(--space-sm) var(--space-md);
		background: var(--color-surface);
		border: 1px solid var(--border-color);
		border-radius: var(--radius-md, 8px);
		box-shadow: var(--shadow-md);
		/* hidden until hover / focus / tap */
		opacity: 0;
		visibility: hidden;
		transform: translateY(-4px);
		transition: opacity 0.16s ease, transform 0.16s ease, visibility 0.16s;
	}
	.inst:hover .inst-card,
	.inst:focus-within .inst-card,
	.inst.open .inst-card {
		opacity: 1;
		visibility: visible;
		transform: translateY(0);
	}

	.inst-logo {
		flex-shrink: 0;
		width: 36px;
		height: 36px;
		border-radius: var(--radius-sm);
		object-fit: contain;
		background: var(--color-bg);
	}
	.inst-body {
		display: flex;
		flex-direction: column;
		gap: 1px;
		min-width: 0;
	}
	.inst-name {
		font-family: var(--font-mono);
		font-size: var(--font-size-2xs);
		font-weight: 600;
		color: var(--color-text);
		line-height: 1.3;
	}
	.inst-loc {
		font-family: var(--font-mono);
		font-size: var(--font-size-2xs);
		color: var(--color-text-subtle, var(--color-text-secondary));
	}
	.inst-links {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-sm);
		margin-top: 2px;
	}
	.inst-links a {
		font-family: var(--font-mono);
		font-size: var(--font-size-2xs);
		color: var(--color-accent);
		text-decoration: none;
		white-space: nowrap;
	}
	.inst-links a:hover {
		text-decoration: underline;
	}
</style>
