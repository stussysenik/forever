<script lang="ts">
	import { profile } from '$lib/data/content';
	import { heading, text } from '$lib/styles/typography';
	import { relativeTime } from '$lib/utils/time';
	import type { ChannelListData } from '$lib/arena/types';

	let { data }: { data: ChannelListData } = $props();
</script>

<svelte:head>
	<title>Miscellaneous · {profile.name}</title>
	<meta name="description" content="Public Are.na spaces by {profile.name}" />
</svelte:head>

<article class="misc-container">
	<header class="misc-header">
		<div class="flex items-baseline gap-sm mb-xs pb-sm border-b border-color">
			<span class="text-accent text-sm" aria-hidden="true">◆</span>
			<h1 class={heading({ level: 'page' })}>Miscellaneous</h1>
			<a class="misc-back font-mono" href="/likes">← likes</a>
		</div>
		<p class={text({ size: 'sm', color: 'muted', leading: 'relaxed' })}>
			Open Are.na spaces — public boards I keep in the wild. New ones appear here the moment
			they go public. 💙
		</p>
	</header>

	{#if data.channels.length}
		<ul class="misc-grid">
			{#each data.channels as ch (ch.slug)}
				<li>
					<a class="misc-card" href="/likes/{ch.slug}">
						<span class="misc-card-title">{ch.title}</span>
						<span class="misc-card-meta font-mono">
							{ch.length} things · updated {relativeTime(ch.updatedAt)}
						</span>
						<span class="misc-card-go font-mono" aria-hidden="true">→</span>
					</a>
				</li>
			{/each}
		</ul>
	{:else if !data.ok}
		<p class={text({ size: 'sm', color: 'subtle' })}>
			Couldn't reach Are.na just now — the spaces will reappear on their own. 💙
		</p>
	{:else}
		<p class={text({ size: 'sm', color: 'subtle' })}>No public spaces yet. 💙</p>
	{/if}
</article>

<style>
	.misc-container {
		max-width: 72rem;
		display: flex;
		flex-direction: column;
		gap: var(--space-2xl);
	}
	.misc-header {
		margin-bottom: var(--space-lg);
	}
	.misc-header p {
		max-width: 50ch;
	}
	.misc-back {
		margin-left: auto;
		font-size: var(--font-size-2xs);
		color: var(--color-text-subtle);
		text-decoration: none;
		transition: color 0.2s ease;
	}
	.misc-back:hover {
		color: var(--color-text-secondary);
	}

	.misc-grid {
		list-style: none;
		margin: 0;
		padding: 0;
		display: grid;
		grid-template-columns: repeat(1, 1fr);
		gap: var(--space-md);
	}
	@media (min-width: 640px) {
		.misc-grid {
			grid-template-columns: repeat(2, 1fr);
		}
	}
	@media (min-width: 1024px) {
		.misc-grid {
			grid-template-columns: repeat(3, 1fr);
			gap: var(--space-lg);
		}
	}

	.misc-card {
		position: relative;
		display: flex;
		flex-direction: column;
		gap: var(--space-2xs);
		height: 100%;
		padding: var(--space-lg);
		background: var(--color-surface);
		border: var(--border-width) solid var(--border-color);
		border-radius: 0.625rem;
		text-decoration: none;
		transition:
			border-color 0.2s ease,
			transform 0.2s ease,
			box-shadow 0.2s ease;
	}
	.misc-card:hover {
		border-color: var(--color-accent);
		transform: translateY(-2px);
		box-shadow: 0 6px 20px -12px color-mix(in oklch, var(--color-accent) 50%, transparent);
	}
	.misc-card-title {
		font-size: var(--font-size-md);
		font-weight: 600;
		color: var(--color-text);
		line-height: 1.3;
	}
	.misc-card-meta {
		font-size: var(--font-size-2xs);
		color: var(--color-text-subtle);
		letter-spacing: 0.02em;
	}
	.misc-card-go {
		position: absolute;
		top: var(--space-lg);
		right: var(--space-lg);
		color: var(--color-text-subtle);
		transition:
			color 0.2s ease,
			transform 0.2s ease;
	}
	.misc-card:hover .misc-card-go {
		color: var(--color-accent);
		transform: translateX(3px);
	}
	@media (prefers-reduced-motion: reduce) {
		.misc-card,
		.misc-card:hover,
		.misc-card-go {
			transition: none;
			transform: none;
		}
	}
</style>
