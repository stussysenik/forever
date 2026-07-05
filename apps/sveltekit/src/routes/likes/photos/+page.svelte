<script lang="ts">
	import { profile } from '$lib/data/content';
	import { heading, label } from '$lib/styles/typography';
	import PhotoGrid from '$lib/components/photos/PhotoGrid.svelte';
	import { photos } from '$lib/data/photos';
</script>

<svelte:head>
	<title>Photos · {profile.name}</title>
	<meta name="description" content="A visual log — frames worth keeping." />
</svelte:head>

<article class="photos-container">
	<header class="flex items-baseline gap-sm mb-lg pb-sm border-b border-color">
		<span class="text-accent text-sm">&#9670;</span>
		<h1 class={heading({ level: 'page' })}>PHOTOS</h1>
		<span class={label({ size: '2xs', color: 'subtle' })}>a visual log</span>
		<span class="ml-auto font-mono text-2xs text-subtle">[{photos.length}]</span>
	</header>

	<PhotoGrid items={photos} size="md" />
</article>

<style>
	.photos-container {
		max-width: 80rem;
		display: flex;
		flex-direction: column;
		gap: var(--space-2xl);
	}
</style>
