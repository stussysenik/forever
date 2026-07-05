<script lang="ts">
    // EXPERIMENTAL PROTOTYPE route — OpenSpec change 001. Not linked from nav.
    // Safe to delete with src/routes/works/lab/.
    import type { PageData } from "./$types";
    import { profile } from "$lib/data/content";
    import WorkDetailPanes from "$lib/components/works-lab/WorkDetailPanes.svelte";

    let { data }: { data: PageData } = $props();
</script>

<svelte:head>
    <title>{data.work.title} · works (lab) | {profile.name}</title>
    <meta name="robots" content="noindex" />
</svelte:head>

<section class="mb-section-gap">
    <div class="flex items-center gap-sm mb-lg pb-sm border-b border-color">
        <a href="/works/lab/detail-route" class="inline-flex items-center gap-xs font-mono text-2xs text-text-muted hover:text-accent no-underline transition-colors">‹ back to works</a>
        <span class="ml-auto font-mono text-2xs px-sm py-2xs rounded-full bg-bg-alt border border-color text-text-subtle">lab · detail-route</span>
    </div>
    <div class="h-[72vh] min-h-[26rem]">
        <WorkDetailPanes work={data.work} />
    </div>
</section>
