<script lang="ts">
    // EXPERIMENTAL PROTOTYPE route — OpenSpec change 001. Not linked from nav.
    // Safe to delete with src/routes/works/lab/.
    //
    // Detail-route pattern: the grid is a list of links; each work has its own page
    // (lab/detail-route/[slug]) — a shareable URL with a real browser back button.
    import { profile } from "$lib/data/content";
    import WorksGrid from "$lib/components/works-lab/WorksGrid.svelte";
    import { heading, text } from "$lib/styles/typography";
</script>

<svelte:head>
    <title>Works · detail-route (lab) | {profile.name}</title>
    <meta name="robots" content="noindex" />
</svelte:head>

<section class="mb-section-gap">
    <div class="flex items-baseline gap-sm mb-sm">
        <span class="text-accent text-sm">◆</span>
        <h1 class={heading({ level: "section" })}>WORKS</h1>
        <a href="/works/lab" class="ml-auto font-mono text-2xs px-sm py-2xs rounded-full bg-bg-alt border border-color text-text-subtle hover:text-accent no-underline transition-colors">lab · detail-route</a>
    </div>
    <p class={`${text({ size: "xs", color: "muted" })} mb-lg`}>Experimental — each card links to its own page. Shareable URL, real back button.</p>
    <WorksGrid hrefFor={(w) => `/works/lab/detail-route/${w.slug}`} />
</section>
