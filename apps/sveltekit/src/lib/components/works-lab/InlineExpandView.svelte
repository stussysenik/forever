<script lang="ts">
    // EXPERIMENTAL PROTOTYPE — design exploration for OpenSpec change 001
    // (works-interaction-prototypes). NOT used by canonical /works. Safe to delete
    // along with the rest of src/lib/components/works-lab/.
    //
    // Inline-expand (accordion) pattern: you never leave the grid. Clicking a card
    // expands its statement in place, beneath the card's full row (so the columns
    // stay aligned); rows below shift down. One open at a time. The card visual is
    // intentionally kept identical to WorksGrid so prototypes compare like-for-like.
    import { slide } from "svelte/transition";
    import { works, type Work } from "$lib/data/works";
    import WorkDetailPanes from "./WorkDetailPanes.svelte";
    import { text, label } from "$lib/styles/typography";
    import { motionEnabled } from "$lib/utils/motion";

    let openSlug = $state<string | null>(null);
    let cols = $state(2);
    let loaded = $state<Record<string, boolean>>({});

    // Stepped easing — same staircase language as STEP_EASE, expressed as a Svelte
    // easing fn so the built-in slide transition reads as digital, not smooth.
    const steps6 = (t: number) => Math.floor(t * 6) / 6;
    const slideDur = () => (motionEnabled() ? 320 : 0);

    function toggle(slug: string) {
        openSlug = openSlug === slug ? null : slug;
    }

    // Track the live column count so the panel can be inserted after the open card's
    // *row end* (not just after the card), keeping the other column from going blank.
    $effect(() => {
        const mq = window.matchMedia("(min-width: 768px)");
        const sync = () => (cols = mq.matches ? 2 : 1);
        sync();
        mq.addEventListener("change", sync);
        return () => mq.removeEventListener("change", sync);
    });

    let openIndex = $derived(openSlug ? works.findIndex((w) => w.slug === openSlug) : -1);
    let openWork = $derived(openIndex < 0 ? null : works[openIndex]);
    let rowEndIndex = $derived(
        openIndex < 0 ? -1 : Math.min(works.length - 1, Math.floor(openIndex / cols) * cols + cols - 1),
    );
</script>

<div class="grid grid-cols-1 md:grid-cols-2 gap-xl">
    {#each works as w, i (w.slug)}
        <button
            type="button"
            onclick={() => toggle(w.slug)}
            class="group flex flex-col gap-sm text-left"
            aria-expanded={openSlug === w.slug}
        >
            <div
                class={`relative aspect-[16/10] rounded-md overflow-hidden border bg-surface shadow-sm transition-all
                    ${openSlug === w.slug ? "border-accent ring-2 ring-accent-subtle" : "border-color group-hover:shadow-md"}`}
            >
                {#if w.embed === "iframe"}
                    <iframe
                        src={w.url}
                        title={w.title}
                        loading="lazy"
                        sandbox="allow-scripts allow-same-origin"
                        referrerpolicy="strict-origin-when-cross-origin"
                        class="absolute inset-0 w-full h-full border-none pointer-events-none"
                        tabindex="-1"
                        onload={() => (loaded[w.slug] = true)}
                    ></iframe>
                    <div class="absolute inset-0 transition-colors group-hover:bg-black/10"></div>
                    {#if !loaded[w.slug]}
                        <div class="absolute inset-0 bg-bg-alt">
                            <div class="absolute inset-0 bg-gradient-to-r from-transparent via-surface to-transparent bg-[length:200%_100%] animate-shimmer"></div>
                        </div>
                    {/if}
                {:else}
                    <div class="absolute inset-0 flex flex-col items-center justify-center gap-xs bg-bg-alt">
                        <span class={label({ size: "2xs", color: "subtle", upper: true })}>private</span>
                        <span class="font-mono text-2xs text-text-subtle group-hover:text-accent transition-colors">launch ↗</span>
                    </div>
                {/if}
            </div>
            <div class="flex items-baseline justify-between gap-sm px-xs">
                <span class={text({ size: "sm", weight: "medium", color: "text" })}>{w.title}</span>
                <span class={`font-mono text-2xs transition-transform duration-150 ${openSlug === w.slug ? "rotate-180 text-accent" : "text-text-subtle"}`}>▾</span>
            </div>
        </button>

        {#if i === rowEndIndex && openWork}
            <div class="md:col-span-2" transition:slide={{ duration: slideDur(), easing: steps6 }}>
                <div class="rounded-md border border-accent-subtle bg-bg-alt pa4 min-h-[20rem]">
                    {#key openWork.slug}
                        <WorkDetailPanes work={openWork} stacked={cols === 1} />
                    {/key}
                </div>
            </div>
        {/if}
    {/each}
</div>

<style>
    @keyframes shimmer {
        0% { background-position: 200% 0; }
        100% { background-position: -200% 0; }
    }
    .animate-shimmer { animation: shimmer 1.8s ease-in-out infinite; }
</style>
