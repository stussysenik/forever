<script lang="ts">
    // EXPERIMENTAL PROTOTYPE route — OpenSpec change 001. Not linked from nav.
    // Safe to delete with src/routes/works/lab/.
    import { profile } from "$lib/data/content";
    import LightboxView from "$lib/components/works-lab/LightboxView.svelte";
    import { heading, text } from "$lib/styles/typography";
</script>

<svelte:head>
    <title>Works · lightbox (lab) | {profile.name}</title>
    <meta name="robots" content="noindex" />
</svelte:head>

<section class="mb-section-gap">
    <div class="flex items-baseline gap-sm mb-sm">
        <span class="text-accent text-sm">◆</span>
        <h1 class={heading({ level: "section" })}>WORKS</h1>
        <a href="/works/lab" class="ml-auto font-mono text-2xs px-sm py-2xs rounded-full bg-bg-alt border border-color text-text-subtle hover:text-accent no-underline transition-colors">lab · lightbox</a>
    </div>
    <p class={`${text({ size: "xs", color: "muted" })} mb-lg`}>Experimental — the grid stays put; a card opens a centred overlay. Esc or click outside closes.</p>
    <LightboxView />
</section>
