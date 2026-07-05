<script lang="ts">
	/**
	 * LiveBoard — the shared Are.na board surface.
	 *
	 * /likes (the hub) and /friendly-reminder (just the board) used to be ~90%
	 * duplicate: same 30s poll, same "updated X ago" stamp, same live-dot pulse,
	 * same empty/error states — and each kept its OWN copy of relativeTime even
	 * though $lib/utils/time already exports one. This is the single source. A
	 * page supplies only what differs: its fallback title, its one-line identity
	 * (`lead`, which disambiguates it from its sibling), and optional header
	 * action / intro snippets.
	 */
	import { heading, text } from '$lib/styles/typography';
	import { relativeTime } from '$lib/utils/time';
	import LikesGrid from './LikesGrid.svelte';
	import type { LikesData } from '$lib/arena/types';
	import type { Snippet } from 'svelte';

	let {
		data,
		fallbackTitle,
		lead,
		headerAction,
		intro
	}: {
		data: LikesData;
		fallbackTitle: string;
		/** the one-line identity that tells this page apart from its sibling */
		lead: string;
		/** optional right-aligned link in the title row */
		headerAction?: Snippet;
		/** optional block between header and grid (e.g. the collection cards) */
		intro?: Snippet;
	} = $props();

	// Seed from the server render, then let the poll keep these live. SvelteKit
	// remounts on navigation, so seeding once is correct.
	let channel = $state(data.channel);
	let blocks = $state(data.blocks);
	let live = $state(false); // pulses briefly when a poll brings new content

	let stamp = $derived(
		channel ? `${channel.length} things · updated ${relativeTime(channel.updatedAt)}` : ''
	);

	// Are.na has no push, so we poll our OWN token-safe endpoint — a 30s
	// heartbeat plus whenever the tab regains focus (the moment a user is most
	// likely to have just edited the board in another tab). State only swaps
	// when the content actually changed, so the grid stays still unless there's
	// genuinely something new — then `live` pulses once.
	async function refresh() {
		try {
			const res = await fetch('/likes/feed');
			if (!res.ok) return;
			const next: LikesData = await res.json();
			if (!next.ok || !next.channel) return;
			const changed =
				next.channel.updatedAt !== channel?.updatedAt || next.blocks.length !== blocks.length;
			if (changed) {
				channel = next.channel;
				blocks = next.blocks;
				live = true;
				setTimeout(() => (live = false), 1800);
			}
		} catch {
			// Offline / transient — keep showing what we have, retry next tick.
		}
	}

	$effect(() => {
		const id = setInterval(refresh, 30_000);
		const onFocus = () => document.visibilityState === 'visible' && refresh();
		document.addEventListener('visibilitychange', onFocus);
		window.addEventListener('focus', onFocus);
		return () => {
			clearInterval(id);
			document.removeEventListener('visibilitychange', onFocus);
			window.removeEventListener('focus', onFocus);
		};
	});
</script>

<article class="live-board">
	<header class="live-board__header">
		<div class="flex items-baseline gap-sm mb-xs pb-sm border-b border-color">
			<span class="text-accent text-sm" aria-hidden="true">◆</span>
			<h1 class={heading({ level: 'page' })}>{channel?.title ?? fallbackTitle}</h1>
			{#if headerAction}{@render headerAction()}{/if}
		</div>
		<p class={text({ size: 'sm', color: 'muted', leading: 'relaxed' })}>{lead}</p>
		{#if stamp}
			<p class="live-board__stamp font-mono">
				<span class="live-dot" class:on={live} aria-hidden="true"></span>
				{stamp}
				{#if channel?.url}
					<span aria-hidden="true">·</span>
					<a
						href={channel.url}
						target="_blank"
						rel="noopener noreferrer"
						class="live-board__source">are.na ↗</a
					>
				{/if}
			</p>
		{/if}
	</header>

	{#if intro}{@render intro()}{/if}

	{#if blocks.length}
		<LikesGrid {blocks} />
	{:else if !data.ok}
		<p class={text({ size: 'sm', color: 'subtle' })}>
			The board's resting for a moment — couldn't reach Are.na. It'll reappear on its own. 💙
		</p>
	{:else}
		<p class={text({ size: 'sm', color: 'subtle' })}>
			Nothing here yet. Add something to the Are.na board and it'll show up. 💙
		</p>
	{/if}
</article>

<style>
	.live-board {
		max-width: 72rem;
		display: flex;
		flex-direction: column;
		gap: var(--space-2xl);
	}
	.live-board__header {
		margin-bottom: var(--space-lg);
	}
	.live-board__header p {
		max-width: 45ch;
	}
	.live-board__stamp {
		display: flex;
		align-items: center;
		gap: var(--space-xs);
		margin-top: var(--space-sm);
		font-size: var(--font-size-2xs);
		color: var(--color-text-subtle);
		letter-spacing: 0.02em;
	}
	.live-board__source {
		color: var(--color-text-subtle);
		text-decoration: none;
		border-bottom: 1px solid transparent;
		transition: color 0.2s ease;
	}
	.live-board__source:hover {
		color: var(--color-text-secondary);
	}

	/* A quiet status light: dim by default, a soft blue pulse when the board has
	   just pulled in something new. The visible "this updates live" signal. */
	.live-dot {
		width: 6px;
		height: 6px;
		border-radius: 50%;
		background: var(--color-border-strong, oklch(0.67 0.005 285));
		flex-shrink: 0;
		transition: background 0.3s ease;
	}
	.live-dot.on {
		background: var(--color-accent, oklch(0.546 0.245 264));
		animation: pulse 1.8s ease-out;
	}
	@keyframes pulse {
		0% {
			box-shadow: 0 0 0 0 color-mix(in oklch, var(--color-accent) 60%, transparent);
		}
		100% {
			box-shadow: 0 0 0 8px transparent;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.live-dot.on {
			animation: none;
		}
	}
</style>
