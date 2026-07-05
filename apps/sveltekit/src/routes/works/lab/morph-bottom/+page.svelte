<script lang="ts">
    // EXPERIMENTAL PROTOTYPE route — OpenSpec change 001. Not linked from nav.
    // Safe to delete with src/routes/works/lab/.
    import { profile } from "$lib/data/content";
    import MorphView from "$lib/components/works-lab/MorphView.svelte";
    import { heading, text } from "$lib/styles/typography";
</script>

<svelte:head>
    <title>Works · morph-bottom (lab) | {profile.name}</title>
    <meta name="robots" content="noindex" />
</svelte:head>

<section class="mb-section-gap">
    <div class="flex items-baseline gap-sm mb-sm">
        <span class="text-accent text-sm">◆</span>
        <h1 class={heading({ level: "section" })}>WORKS</h1>
        <a href="/works/lab" class="ml-auto font-mono text-2xs px-sm py-2xs rounded-full bg-bg-alt border border-color text-text-subtle hover:text-accent no-underline transition-colors">lab · morph-bottom</a>
    </div>
    <p class={`${text({ size: "xs", color: "muted" })} mb-lg`}>Experimental — click a card to morph into the master/detail. Esc closes.</p>
    <MorphView rail="bottom" />
</section>
