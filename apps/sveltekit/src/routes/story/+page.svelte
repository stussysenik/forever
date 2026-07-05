<script lang="ts">
	/**
	 * /story — a scroll-driven narrative. Entries stack full-bleed and reveal as
	 * they enter the viewport (use:reveal in StoryStage). The whole route is
	 * gated by features.story; the storyLayout flag reserves a future carousel
	 * variant without touching the content registry.
	 */
	import { profile } from '$lib/data/content';
	import { heading, text } from '$lib/styles/typography';
	import { features } from '$lib/config/features';
	import { story } from '$lib/story/content';
	import StoryStage from '$lib/components/story/StoryStage.svelte';
</script>

<svelte:head>
	<title>Story · {profile.name}</title>
</svelte:head>

{#if !features.story}
	<div class="story-off">
		<p class={text({ size: 'sm', family: 'mono', color: 'muted' })}>This page is currently off.</p>
	</div>
{:else}
	<article class="story">
		<header class="story__intro">
			<h1 class={heading({ level: 'page' })}>STORY</h1>
			<p class={text({ size: 'sm', family: 'mono', color: 'muted' })}>
				scroll ↓ — a sequence, not a feed
			</p>
		</header>

		{#each story as entry (entry.id)}
			<StoryStage {entry} />
		{/each}
	</article>
{/if}

<style>
	.story {
		display: flex;
		flex-direction: column;
	}
	.story__intro {
		max-width: 46rem;
		margin-inline: auto;
		padding-block: var(--space-2xl, 4rem) var(--space-lg, 1.5rem);
		display: flex;
		flex-direction: column;
		gap: var(--space-xs);
	}
	.story-off {
		padding-block: var(--space-3xl, 6rem);
		text-align: center;
	}
</style>
