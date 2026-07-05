<script lang="ts">
    // EXPERIMENTAL PROTOTYPE — design exploration for OpenSpec change 001
    // (works-interaction-prototypes). NOT used by canonical /works. Safe to delete
    // along with the rest of src/lib/components/works-lab/.
    //
    // The LEAD pattern: the grid is the home; clicking a card morphs (shared-element-ish
    // scale from the card's rect, STEP_EASE) into a full-viewport master/detail. A master
    // rail (bottom or left) switches works laterally; ✕/Esc morphs back to the grid.
    import { gsap } from "gsap";
    import { works, type Work } from "$lib/data/works";
    import WorksGrid from "./WorksGrid.svelte";
    import WorkDetailPanes from "./WorkDetailPanes.svelte";
    import { label } from "$lib/styles/typography";
    import { motionEnabled, STEP_EASE } from "$lib/utils/motion";

    interface Props {
        rail?: "bottom" | "left";
    }
    let { rail = "bottom" }: Props = $props();

    let selected = $state<Work | null>(null);
    let originRect = $state<DOMRect | null>(null);
    let overlayEl = $state<HTMLDivElement | null>(null);

    function open(w: Work, rect: DOMRect) {
        selected = w;
        originRect = rect;
    }

    function closeView() {
        if (motionEnabled() && overlayEl) {
            gsap.to(overlayEl, {
                opacity: 0,
                scale: 0.985,
                duration: 0.2,
                ease: STEP_EASE,
                onComplete: () => (selected = null),
            });
        } else {
            selected = null;
        }
    }

    // Morph in: scale up from the clicked card's centre for a "card grows into the view" feel.
    function morphIn(node: HTMLElement) {
        if (!motionEnabled()) return;
        if (originRect) {
            const cx = originRect.left + originRect.width / 2;
            const cy = originRect.top + originRect.height / 2;
            node.style.transformOrigin = `${cx}px ${cy}px`;
        }
        gsap.fromTo(
            node,
            { opacity: 0, scale: 0.92 },
            { opacity: 1, scale: 1, duration: 0.32, ease: STEP_EASE },
        );
    }

    function railChip(w: Work) {
        const active = w.slug === selected?.slug;
        return `font-mono text-2xs px-sm py-xs rounded-full border whitespace-nowrap transition-all duration-150 shrink-0 ${
            active
                ? "bg-accent-subtle border-accent text-accent font-500"
                : "bg-surface border-color text-text-muted hover:text-text hover:border-border-strong"
        }`;
    }

    // Lock background scroll while the morphed view is open.
    $effect(() => {
        if (!selected) return;
        const prev = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        function onKey(e: KeyboardEvent) {
            if (e.key === "Escape") closeView();
        }
        window.addEventListener("keydown", onKey);
        return () => {
            window.removeEventListener("keydown", onKey);
            document.body.style.overflow = prev;
        };
    });
</script>

<WorksGrid onselect={open} activeSlug={selected?.slug} />

{#if selected}
    <div
        bind:this={overlayEl}
        use:morphIn
        class={`fixed inset-0 z-[2000] bg-bg/95 backdrop-blur pa3 flex gap-sm ${rail === "left" ? "flex-row" : "flex-col"}`}
        role="dialog"
        aria-modal="true"
        aria-label={`${selected.title} — detail`}
    >
        {#if rail === "left"}
            <nav class="flex flex-col gap-xs overflow-y-auto pr-sm shrink-0 w-[11rem]" aria-label="Projects">
                <span class={`${label({ size: "2xs", color: "subtle", upper: true })} mb-xs`}>Works</span>
                {#each works as w (w.slug)}
                    <button type="button" onclick={() => (selected = w)} class={`text-left ${railChip(w)}`}>{w.title}</button>
                {/each}
            </nav>
            <div class="flex-1 min-w-0 flex flex-col gap-sm">
                <div class="flex items-center shrink-0">
                    <span class={label({ size: "2xs", color: "muted", upper: true })}>WORKS ▸ {selected.category ?? "project"}</span>
                    <button type="button" onclick={closeView} aria-label="Close" class="ml-auto w-8 h-8 flex items-center justify-center rounded-md bg-surface border border-color text-text-muted hover:text-text hover:border-border-strong transition-all">✕</button>
                </div>
                <div class="flex-1 min-h-0">
                    {#key selected.slug}
                        <WorkDetailPanes work={selected} />
                    {/key}
                </div>
            </div>
        {:else}
            <div class="flex items-center shrink-0">
                <span class={label({ size: "2xs", color: "muted", upper: true })}>WORKS ▸ {selected.title}</span>
                <button type="button" onclick={closeView} aria-label="Close" class="ml-auto w-8 h-8 flex items-center justify-center rounded-md bg-surface border border-color text-text-muted hover:text-text hover:border-border-strong transition-all">✕</button>
            </div>
            <div class="flex-1 min-h-0">
                {#key selected.slug}
                    <WorkDetailPanes work={selected} />
                {/key}
            </div>
            <nav class="flex gap-xs overflow-x-auto pt-sm shrink-0" aria-label="Projects">
                {#each works as w (w.slug)}
                    <button type="button" onclick={() => (selected = w)} class={railChip(w)}>{w.title}</button>
                {/each}
            </nav>
        {/if}
    </div>
{/if}
