<script lang="ts">
	import { profile } from '$lib/data/content';
	import { heading, label, text } from '$lib/styles/typography';
	import { films } from '$lib/data/library';
	import CoverGrid from '$lib/components/library/CoverGrid.svelte';
	import { LETTERBOXD_USERNAME, LETTERBOXD_URL } from '$lib/config/features';
</script>

<svelte:head>
	<title>Movies · {profile.name}</title>
</svelte:head>

<div class="flex flex-col gap-xl max-w-4xl">
	<section>
		<div class="flex items-baseline gap-sm mb-xs pb-sm border-b border-color">
			<span class="text-accent text-sm">◆</span>
			<h1 class={heading({ level: 'section' })}>MOVIES</h1>
		</div>
		<!-- Letterboxd: the living log lives there; this page is the curated still. -->
		<a
			href={LETTERBOXD_URL}
			target="_blank"
			rel="noopener"
			class={`${text({ size: 'sm', family: 'mono', color: 'muted' })} no-underline hover:text-accent`}
		>
			on letterboxd → @{LETTERBOXD_USERNAME}
		</a>
	</section>

	<div class="flex flex-col gap-2xl">
		{#each films as shelf (shelf.label)}
			<section>
				<h2
					class={`${label({ size: 'xs', upper: true, color: 'muted' })} mb-md pb-2xs border-b border-color-subtle`}
				>
					{shelf.label}
				</h2>
				<CoverGrid items={shelf.items} />
			</section>
		{/each}
	</div>
</div>
