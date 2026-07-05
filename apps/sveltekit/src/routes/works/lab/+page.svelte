<script lang="ts">
    // EXPERIMENTAL lab index — OpenSpec change 001 (works-interaction-prototypes).
    // Not linked from nav/command palette. Safe to delete with src/routes/works/lab/.
    import { profile } from "$lib/data/content";
    import { heading, text, label } from "$lib/styles/typography";

    const prototypes = [
        { slug: "morph-bottom", name: "Morph · bottom rail", status: "lead", note: "Grid card morphs to a full-viewport master/detail; master rail along the bottom.", ready: true },
        { slug: "morph-left", name: "Morph · left rail", status: "lead", note: "Same morph; vertical master rail down the left edge.", ready: true },
        { slug: "lightbox", name: "Lightbox", status: "built", note: "Overlay over the dimmed grid; never reflows.", ready: true },
        { slug: "inline-expand", name: "Inline expand", status: "built", note: "Accordion within the grid; one open at a time.", ready: true },
        { slug: "detail-route", name: "Detail route (href)", status: "built", note: "Own page per work, shareable URL, real back button.", ready: true },
    ];
</script>

<svelte:head>
    <title>Works · lab | {profile.name}</title>
    <meta name="robots" content="noindex" />
</svelte:head>

<section class="mb-section-gap">
    <div class="flex items-baseline gap-sm mb-sm pb-sm border-b border-color">
        <span class="text-accent text-sm">◆</span>
        <h1 class={heading({ level: "section" })}>WORKS · LAB</h1>
        <span class="ml-auto font-mono text-2xs px-sm py-2xs rounded-full bg-bg-alt border border-color text-text-subtle">experimental</span>
    </div>

    <p class={`${text({ size: "sm", color: "muted", leading: "relaxed" })} measure-wide mb-lg`}>
        Archived design exploration for how a <code>/works</code> card opens its artist
        statement (OpenSpec 001). Not linked from nav — these are prototypes to compare,
        not production. The canonical grid at <code>/works</code> is untouched.
    </p>

    <div class="flex flex-col gap-sm">
        {#each prototypes as p}
            {#if p.ready}
                <a href={`/works/lab/${p.slug}`} class="group flex items-baseline gap-sm pa3 rounded-md border border-color bg-surface hover:border-accent transition-colors no-underline">
                    <span class={text({ size: "sm", weight: "medium", color: "text" })}>{p.name}</span>
                    <span class="font-mono text-2xs px-xs py-2xs rounded-full bg-accent-subtle text-accent">{p.status}</span>
                    <span class={`${text({ size: "xs", color: "muted" })} ml-auto text-right measure`}>{p.note}</span>
                    <span class="text-text-subtle group-hover:text-accent transition-colors">→</span>
                </a>
            {:else}
                <div class="flex items-baseline gap-sm pa3 rounded-md border border-dashed border-color bg-bg-alt opacity-70">
                    <span class={text({ size: "sm", weight: "medium", color: "muted" })}>{p.name}</span>
                    <span class={`${label({ size: "2xs", color: "subtle" })}`}>{p.status}</span>
                    <span class={`${text({ size: "xs", color: "subtle" })} ml-auto text-right measure`}>{p.note}</span>
                </div>
            {/if}
        {/each}
    </div>
</section>
