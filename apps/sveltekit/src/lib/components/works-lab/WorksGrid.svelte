<script lang="ts">
    // EXPERIMENTAL PROTOTYPE — design exploration for OpenSpec change 001
    // (works-interaction-prototypes). NOT used by canonical /works. Safe to delete
    // along with the rest of src/lib/components/works-lab/.
    //
    // Reusable /works grid. Two consumption modes:
    //   • onselect(work, rect) — for in-page reveals (lightbox / inline / morph). The
    //     rect is the clicked card's bounding box, so a morph can animate from it.
    //   • hrefFor(work)        — for the href prototype; renders cards as <a> links.
    import { works, type Work } from "$lib/data/works";
    import { text, label } from "$lib/styles/typography";

    interface Props {
        onselect?: (work: Work, rect: DOMRect) => void;
        hrefFor?: (work: Work) => string;
        activeSlug?: string | null;
    }
    let { onselect, hrefFor, activeSlug = null }: Props = $props();

    let loaded = $state<Record<string, boolean>>({});

    function handleClick(e: MouseEvent, w: Work) {
        const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
        onselect?.(w, rect);
    }
</script>

{#snippet cardInner(w: Work)}
    <div
        class={`relative aspect-[16/10] rounded-md overflow-hidden border bg-surface shadow-sm transition-all
            ${activeSlug === w.slug ? "border-accent ring-2 ring-accent-subtle" : "border-color group-hover:shadow-md"}`}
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
            <!-- Gated app: a calm placeholder, never the auth screen. -->
            <div class="absolute inset-0 flex flex-col items-center justify-center gap-xs bg-bg-alt">
                <span class={label({ size: "2xs", color: "subtle", upper: true })}>private</span>
                <span class="font-mono text-2xs text-text-subtle group-hover:text-accent transition-colors">launch ↗</span>
            </div>
        {/if}
    </div>
    <div class="flex items-baseline justify-between gap-sm px-xs">
        <span class={text({ size: "sm", weight: "medium", color: "text" })}>{w.title}</span>
        {#if w.category}
            <span class={`${label({ size: "2xs", color: "subtle" })} lowercase`}>{w.category}</span>
        {/if}
    </div>
{/snippet}

<div class="grid grid-cols-1 md:grid-cols-2 gap-xl">
    {#each works as w (w.slug)}
        {#if hrefFor}
            <a href={hrefFor(w)} class="group flex flex-col gap-sm no-underline">
                {@render cardInner(w)}
            </a>
        {:else}
            <button type="button" onclick={(e) => handleClick(e, w)} class="group flex flex-col gap-sm text-left">
                {@render cardInner(w)}
            </button>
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
