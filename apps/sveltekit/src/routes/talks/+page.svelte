<script lang="ts">
	import { sortedTalks, sortedInterviews, profile, formatDate, getHighlight } from '$lib/data/content';
	import { heading, text, label } from '$lib/styles/typography';
</script>

<svelte:head>
	<title>Talks & Interviews | {profile.name}</title>
	<meta name="description" content="Talks, presentations, and interviews by {profile.name}" />
</svelte:head>

<div class="grid grid-cols-1 md:grid-cols-2 gap-xl">
	<section>
		<div class="flex items-baseline gap-sm mb-lg pb-sm border-b border-color">
			<span class="text-accent text-sm">◆</span>
			<h2 class={heading({ level: 'section' })}>TALKS</h2>
			<span class={label({ size: '2xs', color: 'subtle' })}>({sortedTalks.length})</span>
		</div>
		<ul class="flex flex-col gap-xs">
			{#each sortedTalks as entry}
				<li data-highlight={getHighlight(entry)} class="entry-sm">
					<span class={`${label({ size: 'xs', color: 'subtle' })} min-w-[5ch] flex-shrink-0 font-variant-tabular`}>{formatDate(entry)}</span>
					<span class={`${text({ size: 'sm', weight: 'medium', color: 'text' })} flex-1`}>{entry.title}</span>
					{#if entry.links && entry.links.length > 0}
						<span class="flex gap-sm">
							{#each entry.links as link}
								<a href={link.url} class={`${label({ size: 'xs', color: 'accent' })} no-underline hover:underline`}>{link.label}</a>
							{/each}
						</span>
					{/if}
				</li>
			{/each}
		</ul>
	</section>

	<section>
		<div class="flex items-baseline gap-sm mb-lg pb-sm border-b border-color">
			<span class="text-accent text-sm">◆</span>
			<h2 class={heading({ level: 'section' })}>INTERVIEWS</h2>
			<span class={label({ size: '2xs', color: 'subtle' })}>({sortedInterviews.length})</span>
		</div>
		<ul class="flex flex-col gap-xs">
			{#each sortedInterviews as entry}
				<li data-highlight={getHighlight(entry)} class="entry-sm">
					<span class={`${label({ size: 'xs', color: 'subtle' })} min-w-[5ch] flex-shrink-0 font-variant-tabular`}>{formatDate(entry)}</span>
					<span class={`${text({ size: 'sm', weight: 'medium', color: 'text' })} flex-1`}>{entry.title}</span>
					{#if entry.links && entry.links.length > 0}
						<span class="flex gap-sm">
							{#each entry.links as link}
								<a href={link.url} class={`${label({ size: 'xs', color: 'accent' })} no-underline hover:underline`}>{link.label}</a>
							{/each}
						</span>
					{/if}
				</li>
			{/each}
		</ul>
	</section>
</div>

<style>
	.entry-sm { display: flex; align-items: baseline; gap: var(--space-md); padding: var(--space-xs) var(--space-sm); margin: 0 calc(-1 * var(--space-sm)); border-radius: var(--radius-sm); font-size: var(--font-size-sm); line-height: var(--line-height-snug); }
	.entry-sm:hover { background: var(--color-surface); }
	li[data-highlight]:not([data-highlight="0"]) { padding: var(--space-sm); border-radius: var(--radius-sm); }
	li[data-highlight="3"] { background: var(--color-electric-green); color: #000; }
	li[data-highlight="4"] { background: var(--color-orange); color: #000; }
	li[data-highlight="5"] { background: var(--color-ocean); color: #000; }
	li[data-highlight="6"] { background: var(--color-gold); color: #000; }
	li[data-highlight="7"] { background: var(--color-pink); color: #000; }
	li[data-highlight="8"] { background: var(--color-cloud); color: #000; }
	li[data-highlight="9"] { background: var(--color-red); color: #fff; }
	li[data-highlight="1"] { background: hsl(50, 100%, 88%); }
	li[data-highlight="2"] { background: hsl(140, 60%, 88%); }
</style>
