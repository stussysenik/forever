<script lang="ts">
	// Archived from /experiments while the public route is hidden.
	import { profile } from '$lib/data/content';
	import { heading, text } from '$lib/styles/typography';
	import ExperimentList from '$lib/components/ExperimentList.svelte';
</script>

<svelte:head>
	<title>Experiments · {profile.name}</title>
	<meta name="description" content="Playgrounds where ideas get stress-tested before they become anything." />
</svelte:head>

<article class="experiments-container">
	<header class="experiments-header">
		<div class="flex items-baseline gap-sm mb-xs pb-sm border-b border-color">
			<span class="text-accent text-sm" aria-hidden="true">◆</span>
			<h1 class={heading({ level: 'page' })}>EXPERIMENTS</h1>
		</div>
		<p class={text({ size: 'sm', color: 'muted', leading: 'relaxed' })}>
			Playgrounds where ideas get stress-tested before they become anything.
		</p>
	</header>

	<ExperimentList />
</article>

<style>
	.experiments-container {
		max-width: 72rem;
		display: flex;
		flex-direction: column;
		gap: var(--space-2xl);
	}
	.experiments-header {
		margin-bottom: var(--space-lg);
	}
	.experiments-header p {
		max-width: 45ch;
	}
</style>
