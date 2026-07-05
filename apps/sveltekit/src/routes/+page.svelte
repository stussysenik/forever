<script lang="ts">
	import { sortedWorks, profile, formatDate, getHighlight } from '$lib/data/content';
	import { cvData } from '$lib/data/cv';
	import { nowLine } from '$lib/data/now';
	import AsciiDonut from '$lib/components/AsciiDonut.svelte';
	import InstitutionCard from '$lib/components/InstitutionCard.svelte';
	import ProcessCycle from '$lib/components/ProcessCycle.svelte';
	import PhotoGrid from '$lib/components/photos/PhotoGrid.svelte';
	import { photos } from '$lib/data/photos';
	import { heading, text, label } from '$lib/styles/typography';
	import { onMount } from 'svelte';

	// Only the home feed snaps. Tag the real scroller (<html>) while this page is
	// mounted and clean it off on navigate, so no other route inherits the
	// behaviour. (svelte:html isn't available here, so we toggle the class
	// directly — client-only, which is correct: snapping is enhancement.)
	onMount(() => {
		document.documentElement.classList.add('home-snap');
		return () => document.documentElement.classList.remove('home-snap');
	});

	// Same formatter the /cv page uses, so the home CV section and the full CV
	// render education identically — one shape, two surfaces.
	function formatDateRange(start: string, end?: string): string {
		const startStr = new Date(start).toLocaleDateString('en-US', { year: 'numeric', month: 'short' });
		if (!end) return startStr;
		if (end === 'present') return `${startStr} → present`;
		const endStr = new Date(end).toLocaleDateString('en-US', { year: 'numeric', month: 'short' });
		return `${startStr} → ${endStr}`;
	}
</script>

<svelte:head>
	<title>Stüssy Senik</title>
	<meta name="description" content={profile.shortBio} />
</svelte:head>

<div class="hero-row">
	<div class="hero-text">
		<div class="flex flex-col gap-sm">
			<h1 class={heading({ level: 'hero' })}>{profile.name}</h1>
			<!-- The tagline carries a single footnote marker. Like a paper's keywords
			     under its abstract, the research areas live in the footnote — present
			     but quiet, surfacing only on hover/focus/tap so they never compete
			     with the name. (Depth belongs in a blog post, not the hero.) -->
			<p class={`tagline ${text({ size: 'lg', weight: 'normal', family: 'mono', leading: 'snug', color: 'secondary' })}`}>{profile.taglines[0]?.text}<button type="button" class="fn-marker" aria-label="Current research interests">*</button><span class="fn-body" role="tooltip"><span class="fn-lead">currently exploring:</span>{profile.interests.join(', ')}</span></p>
		</div>
		<div class="flex items-center gap-md pt-xs">
			<span class={label({ size: 'sm', color: 'subtle' })}>{profile.location}</span>
		</div>
		<!-- The one-line bio: who, in interdisciplinary terms (liberal arts + design
		     + engineering + …). Quiet and muted so it supports the identity above
		     without competing with the name. -->
		<p class={`hero-bio ${text({ size: 'sm', family: 'mono', color: 'muted' })}`}>{profile.shortBio}</p>
	</div>
	<div class="hero-donut">
		<div class="absolute w-4/5 h-4/5 rounded-full opacity-15 -z-1" style="background:radial-gradient(circle, var(--color-accent-subtle), transparent)"></div>
		<AsciiDonut />
	</div>
</div>

{#snippet sectionHead(href: string, title: string)}
	<div class="flex items-baseline gap-sm mb-lg pb-sm border-b border-color" style="scroll-margin-top:var(--space-2xl)">
		<span class="text-accent text-sm">&#9670;</span>
		<a {href} class="font-mono text-base font-600 tracking-wide text-text no-underline hover:text-accent">{title}</a>
		<a {href} class="ml-auto font-mono text-sm text-subtle no-underline hover:text-accent transition-transform hover:translate-x-1" aria-label={`open ${title}`}>→</a>
	</div>
{/snippet}

<!-- The feed is a flat list of peer sections. Each is one self-contained block
     with the same header treatment — no nesting, no section-inside-a-section.
     The parent→children hierarchy (likes → photos/videos/…) lives in the nav
     dropdown, so it's expressed in exactly one place. -->
<div class="flex flex-col">
	<!-- WORKS -->
	<section id="works" class="feed-section mb-section-gap scroll-mt-xl">
		{@render sectionHead('/works', 'WORKS')}
		<ul class="flex flex-col gap-sm">
			{#each sortedWorks as entry}
				<li class="works-row" data-highlight={getHighlight(entry)}>
					<span class={`${label({ size: 'xs', color: 'subtle' })} works-date`}>{formatDate(entry)}</span>
					<span class={`${text({ size: 'sm', weight: 'medium', color: 'text' })} works-title`}>{entry.title}</span>
					{#if entry.links && entry.links.length > 0}
						<span class="works-links">
							{#each entry.links as link}
								<a href={link.url} class={`${label({ size: 'xs', color: 'accent' })} works-link`}>{link.label}</a>
							{/each}
						</span>
					{/if}
				</li>
			{/each}
		</ul>
	</section>


	<!-- PROCESS — the central philosophy of the piece. Given room to read as an
	     emblem: large, centered, the visual anchor of the whole feed. -->
	<section id="process" class="feed-section mb-section-gap scroll-mt-xl">
		{@render sectionHead('/process', 'PROCESS')}
		<div class="process-stage flex flex-col items-center justify-center gap-lg">
			<p class={text({ size: 'sm', family: 'mono', color: 'muted' })}>REMIX, RE-THINK RE:IMAGINE</p>
			<ProcessCycle />
		</div>
	</section>

	<!-- PHOTOS — a big, centered single-column gallery, like a photographer's
	     index page, that leads into the full visual log at /likes/photos. -->
	<section id="photos" class="feed-section mb-section-gap scroll-mt-xl">
		{@render sectionHead('/likes/photos', 'PHOTOS')}
		<a href="/likes/photos" class="block no-underline">
			<PhotoGrid items={photos} size="lg" />
		</a>
	</section>

	<!-- NOW -->
	<section id="now" class="feed-section mb-section-gap scroll-mt-xl">
		{@render sectionHead('/now', 'NOW')}
		<p class={text({ size: 'sm', family: 'mono', color: 'muted' })}>{nowLine}</p>
	</section>

	<!-- CV — mirrors the /cv page: name, one-line summary, then the same
	     education list rendered through the same formatter. -->
	<section id="cv" class="feed-section mb-section-gap scroll-mt-xl">
		{@render sectionHead('/cv', 'CV')}
		<div class="flex flex-col gap-lg">
			<div class="flex flex-col gap-xs">
				<span class={text({ size: 'sm', weight: 'medium', color: 'text' })}>{cvData.name}</span>
				<span class={`${label({ size: 'xs', color: 'subtle' })}`}>{cvData.summary ?? cvData.jobTitle}</span>
			</div>

			<div class="flex flex-col gap-md">
				<span class={`${label({ size: '2xs', color: 'subtle' })} lowercase`}>education ({cvData.education.length})</span>
				{#each cvData.education as entry (entry.id)}
					<div class="flex flex-col gap-3xs">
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
		</div>
	</section>
</div>

<style>
	/* "Snapped, gripped to precise points." Each feed section is a snap target;
	   the scroller (<html>) only engages proximity snapping on small screens, so
	   the phone settles each section cleanly into view while desktop stays free.
	   Proximity, not mandatory — sections taller than the viewport (works,
	   photos) must never trap the scroll. scroll-padding-top clears the fixed
	   header so a snapped section lands just beneath it, not under it. */
	.feed-section {
		scroll-snap-align: start;
	}
	:global(html.home-snap) {
		scroll-padding-top: var(--space-2xl);
	}
	@media (max-width: 860px) {
		:global(html.home-snap) {
			scroll-snap-type: y proximity;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		:global(html.home-snap) {
			scroll-snap-type: none;
		}
	}

	.hero-row {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-start;
		justify-content: space-between;
		margin-bottom: var(--space-xl);
		padding-top: var(--space-md);
		gap: var(--space-2xl);
	}
	.hero-text {
		flex: 1.618 1 320px;
		max-width: 50ch;
		display: flex;
		flex-direction: column;
		gap: var(--space-lg);
	}
	.hero-donut {
		flex: 1 1 280px;
		max-width: 600px;
		display: flex;
		/* Snapped to the right edge of the hero so the name anchors left and the
		   donut balances it on the right — a settled two-column masthead. */
		justify-content: flex-end;
		align-items: center;
		min-width: 0;
		overflow: hidden;
		position: relative;
	}

	@media (max-width: 860px) {
		.hero-row {
			flex-direction: column;
			align-items: center;
		}
		.hero-text {
			max-width: 100%;
			flex: 1 1 auto;
			text-align: center;
		}
		.hero-donut {
			flex: 1 1 auto;
			width: 100%;
			max-width: 100%;
		}
	}

	/* Keywords-as-footnote. The identity (name + tagline) stays uncluttered; the
	   research areas hide behind a single marker and surface only on intent —
	   hover, keyboard focus, or tap. A small reveal with motion gives the
	   interaction a visible response so the marker reads as "there's more here". */
	.tagline {
		position: relative;
	}
	.fn-marker {
		font: inherit;
		font-size: 0.62em;
		vertical-align: super;
		line-height: 0;
		margin-left: 1px;
		padding: 0 2px;
		border: none;
		background: none;
		color: var(--color-accent);
		cursor: help;
		transition: color 0.15s, transform 0.15s;
	}
	.fn-marker:hover,
	.fn-marker:focus-visible {
		color: var(--color-text);
		transform: translateY(-1px);
		outline: none;
	}
	/* Hidden by default; unfolds into a floating, fully opaque panel of blue
	   research-keyword chips. The solid card + blue left-rule + soft shadow let it
	   sit cleanly OVER the bio beneath it (no text bleeding through, the way the
	   old transparent run leaked), and reads as a deliberate margin note rather
	   than an accidental overlap. */
	.fn-body {
		position: absolute;
		left: 0;
		top: calc(100% + var(--space-2xs));
		z-index: 20;
		/* A research-paper keyword line: a single flowing run of comma-separated
		   terms behind a quiet label — succinct, says a lot in little space. The
		   opaque card + blue left-rule let it sit cleanly OVER the bio beneath it. */
		width: max-content;
		max-width: min(92vw, 52ch);
		padding: var(--space-sm) var(--space-md);
		background: var(--color-bg);
		border: 1px solid var(--color-accent-subtle);
		border-left: 2px solid var(--color-accent);
		border-radius: var(--radius-sm);
		box-shadow: 0 12px 30px -16px color-mix(in oklch, var(--color-accent) 60%, transparent),
			0 2px 8px -4px rgb(0 0 0 / 0.12);
		text-align: left;
		font-family: var(--font-mono);
		font-size: var(--font-size-xs);
		line-height: 1.6;
		color: var(--color-text-secondary);
		opacity: 0;
		visibility: hidden;
		/* Unfold from the marker: scale + lift, anchored top-left so it grows out
		   of the asterisk rather than just fading in place. */
		transform-origin: top left;
		transform: translateY(-4px) scale(0.96);
		transition: opacity 0.18s ease, transform 0.2s cubic-bezier(0.2, 0.8, 0.2, 1), visibility 0.2s;
	}
	/* Transparent bridge across the gap so moving the cursor from the marker down
	   to the panel never drops the hover. */
	.fn-body::before {
		content: '';
		position: absolute;
		left: 0;
		right: 0;
		top: calc(-1 * var(--space-sm));
		height: var(--space-sm);
	}
	.fn-marker:hover + .fn-body,
	.fn-marker:focus-visible + .fn-body,
	.fn-body:hover {
		opacity: 1;
		visibility: visible;
		transform: translateY(0) scale(1);
	}
	/* The keyword label, the way a paper prefixes its keyword line — blue, italic,
	   inline before the terms. */
	.fn-lead {
		margin-right: 0.5ch;
		font-style: italic;
		color: var(--color-accent);
	}

	/* The process emblem gets vertical breathing room so it reads as the piece's
	   centerpiece rather than another list item. */
	.process-stage {
		padding: var(--space-xl) 0;
	}

	.hero-bio {
		max-width: 50ch;
		line-height: 1.6;
		margin-top: var(--space-2xs);
	}

	.works-row {
		display: flex; align-items: center; gap: var(--space-md);
		padding: var(--space-sm) 0;
	}
	.works-date {
		min-width: 5ch; flex-shrink: 0; font-variant-numeric: tabular-nums;
		line-height: 1;
	}
	.works-title { flex: 1; line-height: calc(var(--line-height-snug) * 1.1); }
	.works-links {
		display: flex; gap: var(--space-sm); flex-shrink: 0; align-items: center;
	}
	.works-link {
		text-decoration: none; line-height: 1;
	}
	.works-link:hover { text-decoration: underline; }

	li[data-highlight]:not([data-highlight="0"]) {
		padding: var(--space-sm);
		border-radius: var(--radius-sm);
	}
	li[data-highlight="3"] { background: var(--color-electric-green); color: #000; }
	li[data-highlight="4"] { background: var(--color-orange); color: #000; }
	li[data-highlight="5"] { background: var(--color-ocean); color: #000; }
	li[data-highlight="6"] { background: var(--color-gold); color: #000; }
	li[data-highlight="7"] { background: var(--color-pink); color: #000; }
	li[data-highlight="8"] { background: var(--color-cloud); color: #000; }
	li[data-highlight="9"] { background: var(--color-red); color: #fff; }
	li[data-highlight="1"] { background: hsl(50, 100%, 88%); }
	li[data-highlight="2"] { background: hsl(140, 60%, 88%); }

	/* Theme-independent text ink on highlight chips. Selector specificity
	   (0,3,1) beats the `.text-text`/`.text-accent` !important utilities (0,1,0)
	   so the row text stays legible in BOTH light and full-black dark themes. */
	li[data-highlight]:not([data-highlight="0"]) .works-date,
	li[data-highlight]:not([data-highlight="0"]) .works-title,
	li[data-highlight]:not([data-highlight="0"]) .works-link {
		color: var(--color-highlight-ink) !important;
	}
	li[data-highlight="9"] .works-date,
	li[data-highlight="9"] .works-title,
	li[data-highlight="9"] .works-link {
		color: var(--color-highlight-ink-inverse) !important;
	}
</style>
