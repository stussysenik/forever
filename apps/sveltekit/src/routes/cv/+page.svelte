<script lang="ts">
	import { heading, text, label } from '$lib/styles/typography';
	import { cvData } from '$lib/data/cv';
	import RequestCv from '$lib/components/RequestCv.svelte';
	import InstitutionCard from '$lib/components/InstitutionCard.svelte';

	function formatDateRange(start: string, end?: string): string {
		const startDate = new Date(start);
		const startStr = startDate.toLocaleDateString('en-US', { year: 'numeric', month: 'short' });
		if (!end) return startStr;
		if (end === 'present') return `${startStr} → present`;
		const endDate = new Date(end);
		return `${startStr} → ${endDate.toLocaleDateString('en-US', { year: 'numeric', month: 'short' })}`;
	}

	const education = cvData.education;
</script>

<svelte:head>
	<title>CV | {cvData.name}</title>
</svelte:head>

<div class="flex flex-col gap-2xl">
	<header class="flex flex-col gap-sm">
		<h1 class={heading({ level: 'page' })}>{cvData.name}</h1>
		<!-- Same line the home CV section shows — the two stay in sync via cvData. -->
		<p class={`${text({ size: 'sm', family: 'mono', color: 'muted' })} max-w-prose`}>{cvData.summary ?? cvData.jobTitle}</p>
	</header>

	<section>
		<div class="flex items-baseline gap-sm mb-lg pb-sm border-b border-color">
			<span class="text-accent text-sm">◆</span>
			<h2 class={heading({ level: 'section' })}>EDUCATION</h2>
			<span class={label({ size: '2xs', color: 'subtle' })}>({education.length})</span>
		</div>
		<div class="flex flex-col gap-lg">
			{#each education as entry}
				<div class="flex flex-col gap-xs">
					<div class="flex items-baseline justify-between gap-sm">
						<span class={text({ size: 'sm', weight: 'medium' })}>{entry.title}</span>
						<span class={`${label({ size: '2xs', color: 'subtle' })} whitespace-nowrap`}>{formatDateRange(entry.startDate, entry.endDate)}</span>
					</div>
					{#if entry.organization}
						{#if entry.url || entry.wikipedia}
							<InstitutionCard organization={entry.organization} location={entry.location} url={entry.url} wikipedia={entry.wikipedia} />
						{:else}
							<span class={text({ size: 'xs', family: 'mono', color: 'muted' })}>{entry.organization}</span>
						{/if}
					{/if}
				</div>
			{/each}
		</div>
	</section>

	<RequestCv />
</div>
