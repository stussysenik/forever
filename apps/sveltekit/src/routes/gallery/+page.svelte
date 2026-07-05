<script lang="ts">
	import { galleryItems, type GalleryItem } from '$lib/data/content';
	import { heading, text, label } from '$lib/styles/typography';

	const categoryColors: Record<string, string> = {
		design: '#e04040',
		technology: '#4060e0',
		art: '#c09030',
		film: '#8040b0',
	};

	const ratioMap: Record<number, string> = {
		0: '100%',
		1: '133.33%',
		2: '150%',
		3: '75%',
		4: '56.25%',
	};

	const extendedGallery: (GalleryItem & { ratio: number })[] = [
		...galleryItems.map((item, i) => ({ ...item, ratio: i % 5 })),
		{ id: 'exp-1', title: 'Raymarching', thumbnail: '', category: ['technology'], year: 2023, ratio: 1 },
		{ id: 'exp-2', title: 'Generative Type', thumbnail: '', category: ['design', 'technology'], year: 2023, ratio: 2 },
		{ id: 'exp-3', title: 'Sound Visual', thumbnail: '', category: ['art', 'technology'], year: 2022, ratio: 3 },
		{ id: 'exp-4', title: 'Arch Render', thumbnail: '', category: ['design'], year: 2021, ratio: 4 },
		{ id: 'exp-5', title: 'Documentary', thumbnail: '', category: ['film'], year: 2022, ratio: 0 },
		{ id: 'exp-6', title: 'WebGPU Particles', thumbnail: '', category: ['technology'], year: 2024, ratio: 1 },
		{ id: 'exp-7', title: 'Brand System', thumbnail: '', category: ['design'], year: 2021, ratio: 2 },
		{ id: 'exp-8', title: 'Installation', thumbnail: '', category: ['art', 'technology'], year: 2020, ratio: 3 },
		{ id: 'exp-9', title: 'Music Video', thumbnail: '', category: ['film', 'art'], year: 2019, ratio: 4 },
		{ id: 'exp-10', title: 'CAD Study', thumbnail: '', category: ['design'], year: 2023, ratio: 0 },
		{ id: 'exp-11', title: 'Shader Art', thumbnail: '', category: ['technology', 'art'], year: 2024, ratio: 1 },
		{ id: 'exp-12', title: 'Product Viz', thumbnail: '', category: ['design'], year: 2022, ratio: 2 },
		{ id: 'exp-13', title: 'Exp. Film', thumbnail: '', category: ['film'], year: 2021, ratio: 3 },
		{ id: 'exp-14', title: 'Kinetic', thumbnail: '', category: ['art'], year: 2020, ratio: 4 },
		{ id: 'exp-15', title: 'Real-time GFX', thumbnail: '', category: ['technology'], year: 2024, ratio: 0 },
		{ id: 'exp-16', title: 'Motion Sys', thumbnail: '', category: ['design'], year: 2023, ratio: 1 },
	];

	let activeFilter = $state('all');

	let filteredItems = $derived(
		activeFilter === 'all'
			? extendedGallery
			: extendedGallery.filter(item => item.category.includes(activeFilter as any))
	);
</script>

<svelte:head>
	<title>Gallery</title>
</svelte:head>

<article class="gallery-container">
	<header class="gallery-header">
		<div class="flex items-baseline gap-sm mb-sm pb-sm border-b border-color">
			<span class="text-accent text-sm">&#9670;</span>
			<h1 class={heading({ level: 'section' })}>GALLERY</h1>
			<span class={label({ size: '2xs', color: 'subtle' })}>({filteredItems.length})</span>
			<div class="ml-auto flex gap-xs">
				<button onclick={() => activeFilter = 'all'} class="filter-btn" class:filter-btn-active={activeFilter === 'all'}>all</button>
				{#each ['design', 'technology', 'art', 'film'] as cat}
					<button onclick={() => activeFilter = cat} class="filter-btn" class:filter-btn-active={activeFilter === cat}>{cat}</button>
				{/each}
			</div>
		</div>
		<p class={text({ size: 'sm', color: 'muted' })}>
			A visual atlas of works, experiments, and fragments.
		</p>
	</header>

	<div class="gallery-grid masonry">
		{#each filteredItems as item}
			<div class="gallery-item grow-card" style="--ratio-pb: {ratioMap[item.ratio]}">
				<div class="gallery-media aspect-ratio-box" style="padding-bottom: var(--ratio-pb)">
					<div class="gallery-placeholder" style="background: {categoryColors[item.category[0]] || 'var(--color-text-subtle)'}15">
						<div class="gallery-texture"></div>
						<span class="gallery-label">{item.title.slice(0, 3).toUpperCase()}</span>
					</div>
				</div>
				<div class="gallery-info">
					<div class="gallery-title-row">
						<span class={text({ size: 'xs', weight: 'medium', color: 'text' })}>{item.title}</span>
						<span class="gallery-year">{item.year}</span>
					</div>
					<div class="gallery-tags">
						{#each item.category as cat}
							<div class="gallery-tag" style="--cat-color: {categoryColors[cat] || '#888'}">
								<span class="gallery-dot"></span>
								{cat}
							</div>
						{/each}
					</div>
				</div>
			</div>
		{/each}
	</div>
</article>

<style>
	.gallery-container {
		max-width: 80rem;
	}

	.gallery-header {
		margin-bottom: var(--space-xl);
	}
	.gallery-header p { max-width: 45ch; }

	.filter-btn {
		font-family: var(--font-mono);
		font-size: var(--font-size-2xs);
		padding: 2px 8px;
		border-radius: 3px;
		border: 1px solid var(--border-color);
		background: transparent;
		color: var(--color-text-muted);
		cursor: pointer;
		transition:
			color var(--duration-fast) var(--easing),
			border-color var(--duration-fast) var(--easing),
			background-color var(--duration-fast) var(--easing),
			transform var(--duration-fast) var(--easing-out);
	}
	.filter-btn:hover { border-color: var(--color-accent); color: var(--color-text); }
	.filter-btn:active { transform: scale(0.96); }
	.filter-btn-active {
		background: var(--color-accent);
		color: white;
		border-color: var(--color-accent);
	}
	.filter-btn-active:hover { color: white; }

	.gallery-grid {
		display: grid;
		grid-template-columns: 1fr;
		gap: var(--space-lg);
	}
	@media (min-width: 32em) { .gallery-grid { grid-template-columns: repeat(2, 1fr); } }
	@media (min-width: 52em) { .gallery-grid { grid-template-columns: repeat(3, 1fr); } }
	@media (min-width: 72em) { .gallery-grid { grid-template-columns: repeat(4, 1fr); } }

	.masonry {
		align-items: start;
	}

	.gallery-item {
		display: flex;
		flex-direction: column;
		gap: var(--space-sm);
		break-inside: avoid;
	}

	.grow-card {
		transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
	}
	.grow-card:hover {
		transform: translateY(-4px);
	}

	.aspect-ratio-box {
		position: relative;
		width: 100%;
		overflow: hidden;
		border-radius: 6px;
		border: 1px solid var(--border-color-subtle);
		transition: border-color 0.2s ease;
	}
	.gallery-item:hover .aspect-ratio-box {
		border-color: var(--color-accent);
	}

	.gallery-placeholder {
		position: absolute;
		inset: 0;
		display: flex;
		align-items: center;
		justify-content: center;
		transition: transform 0.4s ease, opacity 0.3s ease;
	}
	.gallery-item:hover .gallery-placeholder {
		transform: scale(1.04);
	}

	.gallery-texture {
		position: absolute;
		inset: 0;
		opacity: 0.06;
		background-image: repeating-linear-gradient(
			0deg,
			transparent,
			transparent 2px,
			rgba(0,0,0,0.1) 2px,
			rgba(0,0,0,0.1) 4px
		);
	}

	.gallery-label {
		position: relative;
		font-family: var(--font-display);
		font-size: var(--font-size-xl);
		font-weight: 300;
		color: var(--color-text-subtle);
		opacity: 0.4;
		letter-spacing: 0.05em;
		user-select: none;
	}

	.gallery-info {
		display: flex;
		flex-direction: column;
		gap: var(--space-xs);
		padding: 0 2px;
	}

	.gallery-title-row {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
	}

	.gallery-year {
		font-family: var(--font-mono);
		font-size: var(--font-size-2xs);
		color: var(--color-text-subtle);
	}

	.gallery-tags {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-xs);
	}

	.gallery-tag {
		font-family: var(--font-mono);
		font-size: var(--font-size-3xs);
		color: var(--cat-color);
		display: flex;
		align-items: center;
		gap: 3px;
	}

	.gallery-dot {
		width: 6px;
		height: 6px;
		border-radius: 50%;
		background: var(--cat-color);
		opacity: 0.5;
	}
</style>
