<script lang="ts">
	import { profile } from '$lib/data/content';
	import { heading, text, label } from '$lib/styles/typography';
	import { videosByDate, videoYear, embedUrl, watchUrl } from '$lib/data/videos';

	// Running order is data-driven: newest first by publish date. Edit dates in
	// $lib/data/videos.ts and this list reorders itself.
	const ordered = videosByDate();
</script>

<svelte:head>
	<title>Videos · {profile.name}</title>
	<meta name="description" content="Films & clips, embedded and playable." />
</svelte:head>

<article class="videos-container">
	<header class="flex items-baseline gap-sm mb-lg pb-sm border-b border-color">
		<span class="text-accent text-sm">&#9670;</span>
		<h1 class={heading({ level: 'page' })}>VIDEOS</h1>
		<span class={label({ size: '2xs', color: 'subtle' })}>films &amp; clips</span>
		<span class="ml-auto font-mono text-2xs text-subtle">[{ordered.length}]</span>
	</header>

	<div class="video-list">
		{#each ordered as v (v.id)}
			<section class="video-item">
				<div class="flex items-baseline justify-between gap-sm mb-sm">
					<h2 class={text({ size: 'sm', weight: 'medium' })}>{v.title}</h2>
					<span class={`${label({ size: '2xs', color: 'subtle' })} whitespace-nowrap`}>{videoYear(v)}</span>
				</div>
				<div class="video-frame">
					<iframe
						src={embedUrl(v.id)}
						title={v.title}
						loading="lazy"
						allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
						referrerpolicy="strict-origin-when-cross-origin"
						allowfullscreen
					></iframe>
				</div>
				<a
					class="video-out font-mono"
					href={watchUrl(v.id)}
					target="_blank"
					rel="noopener noreferrer">open on YouTube ↗</a
				>
			</section>
		{/each}
	</div>
</article>

<style>
	.videos-container {
		max-width: 64rem;
		display: flex;
		flex-direction: column;
		gap: var(--space-2xl);
	}
	.video-list {
		display: flex;
		flex-direction: column;
		gap: var(--space-2xl);
	}
	/* Responsive 16:9 — the padding-top box is the classic ratio lock so the
	   iframe scales with the column on every screen. */
	.video-frame {
		position: relative;
		width: 100%;
		padding-top: 56.25%;
		overflow: hidden;
		border-radius: var(--radius-sm);
		border: 1px solid var(--border-color);
		background: #000;
	}
	.video-frame iframe {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		border: 0;
	}
	.video-out {
		display: inline-block;
		margin-top: var(--space-sm);
		font-size: var(--font-size-2xs);
		color: var(--color-text-subtle);
		text-decoration: none;
		transition: color 0.2s ease;
	}
	.video-out:hover {
		color: var(--color-accent);
	}
</style>
