<script lang="ts">
    // EXPERIMENTAL PROTOTYPE — design exploration for OpenSpec change 001
    // (works-interaction-prototypes). NOT used by canonical /works. Safe to delete
    // along with the rest of src/lib/components/works-lab/.
    //
    // Lightbox pattern: the grid stays put (dimmed, never reflowed); clicking a card
    // opens a centred overlay with the shared detail panes. Esc or click-outside
    // closes. Pop-in/out uses STEP_EASE so it shares the digital motion language.
    import { gsap } from "gsap";
    import { type Work } from "$lib/data/works";
    import WorksGrid from "./WorksGrid.svelte";
    import WorkDetailPanes from "./WorkDetailPanes.svelte";
    import { label } from "$lib/styles/typography";
    import { motionEnabled, STEP_EASE } from "$lib/utils/motion";

    let selected = $state<Work | null>(null);
    let panelEl = $state<HTMLDivElement | null>(null);

    function open(w: Work) {
        selected = w;
    }

    function close() {
        if (motionEnabled() && panelEl) {
            gsap.to(panelEl, {
                opacity: 0,
                scale: 0.98,
                duration: 0.18,
                ease: STEP_EASE,
                onComplete: () => (selected = null),
            });
        } else {
            selected = null;
        }
    }

    // Pop the panel in from a slight scale-down — a calm "card lifts off the grid" feel.
    function popIn(node: HTMLElement) {
        if (!motionEnabled()) return;
        gsap.fromTo(
            node,
            { opacity: 0, scale: 0.96 },
            { opacity: 1, scale: 1, duration: 0.26, ease: STEP_EASE },
        );
    }

    // Lock background scroll + wire Esc while the overlay is open.
    $effect(() => {
        if (!selected) return;
        const prev = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        function onKey(e: KeyboardEvent) {
            if (e.key === "Escape") close();
        }
        window.addEventListener("keydown", onKey);
        return () => {
            window.removeEventListener("keydown", onKey);
            document.body.style.overflow = prev;
        };
    });
</script>

<WorksGrid onselect={(w) => open(w)} activeSlug={selected?.slug} />

{#if selected}
    <!-- svelte-ignore a11y_click_events_have_key_events a11y_no_static_element_interactions -->
    <div
        class="fixed inset-0 z-[2000] bg-bg/80 backdrop-blur-sm flex items-center justify-center pa4"
        onclick={close}
        role="presentation"
    >
        <div
            bind:this={panelEl}
            use:popIn
            onclick={(e) => e.stopPropagation()}
            class="relative w-full max-w-5xl max-h-[88vh] flex flex-col overflow-hidden rounded-lg border border-color bg-bg shadow-xl"
            role="dialog"
            aria-modal="true"
            aria-label={`${selected.title} — detail`}
            tabindex="-1"
        >
            <div class="flex items-center shrink-0 px-lg py-md border-b border-color">
                <span class={label({ size: "2xs", color: "muted", upper: true })}>WORKS ▸ {selected.title}</span>
                <button type="button" onclick={close} aria-label="Close" class="ml-auto w-8 h-8 flex items-center justify-center rounded-md bg-surface border border-color text-text-muted hover:text-text hover:border-border-strong transition-all">✕</button>
            </div>
            <div class="flex-1 min-h-0 overflow-y-auto pa4">
                {#key selected.slug}
                    <WorkDetailPanes work={selected} />
                {/key}
            </div>
        </div>
    </div>
{/if}
