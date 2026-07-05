<script lang="ts">
	import { profile } from '$lib/data/content';
	import { heading, text } from '$lib/styles/typography';
	import { relativeTime } from '$lib/utils/time';
	import LikesGrid from '$lib/components/likes/LikesGrid.svelte';
	import type { LikesData } from '$lib/arena/types';

	let { data }: { data: LikesData } = $props();

	// Static per-channel render (ISR-backed) — no live poll here; the home /likes
	// board owns the real-time treatment.
	const stamp = $derived(
		data.channel
			? `${data.channel.length} things · updated ${relativeTime(data.channel.updatedAt)}`
			: ''
	);
</script>

<svelte:head>
	<title>{data.channel?.title ?? 'Space'} · {profile.name}</title>
	{#if data.channel?.description}
		<meta name="description" content={data.channel.description} />
	{/if}
</svelte:head>

<article class="channel-container">
	<header class="channel-header">
		<div class="flex items-baseline gap-sm mb-xs pb-sm border-b border-color">
			<span class="text-accent text-sm" aria-hidden="true">◆</span>
			<h1 class={heading({ level: 'page' })}>{data.channel?.title ?? 'Space'}</h1>
			<a class="channel-back font-mono" href="/likes/miscellaneous">← all spaces</a>
		</div>
		{#if data.channel?.description}
			<p class={text({ size: 'sm', color: 'muted', leading: 'relaxed' })}>
				{data.channel.description}
			</p>
		{/if}
		{#if stamp}
			<p class="channel-stamp font-mono">
				{stamp}
				{#if data.channel?.url}
					<span aria-hidden="true">·</span>
					<a href={data.channel.url} target="_blank" rel="noopener noreferrer" class="channel-source"
						>are.na ↗</a
					>
				{/if}
			</p>
		{/if}
	</header>

	{#if data.blocks.length}
		<LikesGrid blocks={data.blocks} />
	{:else if !data.ok}
		<p class={text({ size: 'sm', color: 'subtle' })}>
			This space is resting for a moment — couldn't reach Are.na. It'll reappear on its own. 💙
		</p>
	{:else}
		<p class={text({ size: 'sm', color: 'subtle' })}>Nothing in this space yet. 💙</p>
	{/if}
</article>

<style>
	.channel-container {
		max-width: 72rem;
		display: flex;
		flex-direction: column;
		gap: var(--space-2xl);
	}
	.channel-header {
		margin-bottom: var(--space-lg);
	}
	.channel-header p {
		max-width: 45ch;
	}
	.channel-back {
		margin-left: auto;
		font-size: var(--font-size-2xs);
		color: var(--color-text-subtle);
		text-decoration: none;
		transition: color 0.2s ease;
	}
	.channel-back:hover {
		color: var(--color-text-secondary);
	}
	.channel-stamp {
		margin-top: var(--space-sm);
		font-size: var(--font-size-2xs);
		color: var(--color-text-subtle);
		letter-spacing: 0.02em;
	}
	.channel-source {
		color: var(--color-text-subtle);
		text-decoration: none;
		transition: color 0.2s ease;
	}
	.channel-source:hover {
		color: var(--color-text-secondary);
	}
</style>
