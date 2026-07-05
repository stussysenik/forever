<script lang="ts">
    /**
     * Right-rail Table of Contents — ported from the Quartz v4 TOC.
     *
     * Behaviour preserved from Quartz:
     *  - lists section anchors for the page
     *  - scroll-spy: highlights the entry whose section is currently in view
     *    (IntersectionObserver, same idea as Quartz's toc.inline.ts)
     *  - collapsible
     *  - supports one level of nesting (e.g. photos/books under likes)
     *
     * Presentation is "silent luxury": monochrome, low-contrast, no loud accent.
     * The TOC is secondary navigation, so it stays muted and recedes until
     * hovered/opened. Two responsive layouts share one list:
     *  - ≥1200px (xl): a fixed translucent right rail; never reserves layout
     *    space and never overlaps content.
     *  - <1200px: a small floating "contents" pill bottom-right that toggles a
     *    popover list — stays out of the way on tablet/mobile.
     * Styled entirely with UnoCSS / Tachyons-style utilities + theme tokens.
     */
    import { onMount } from "svelte";
    import { snapIndicator } from "$lib/utils/motion";

    interface Section {
        id: string;
        label: string;
        children?: Section[];
    }

    let { sections }: { sections: Section[] } = $props();

    // Flat list of every observable section (parents + children).
    const flat: Section[] = sections.flatMap((s) => [s, ...(s.children ?? [])]);

    let activeId = $state(flat[0]?.id ?? "");
    let collapsed = $state(false); // desktop rail collapse
    let open = $state(false); // mobile popover
    let scrolled = $state(false); // reveal rail only after the hero scrolls away
    let navEl: HTMLElement;

    onMount(() => {
        const onScroll = () => {
            scrolled = window.scrollY > 280;
        };
        onScroll();
        window.addEventListener("scroll", onScroll, { passive: true });

        const visible = new Map<string, number>();
        const observer = new IntersectionObserver(
            (entries) => {
                for (const entry of entries) {
                    if (entry.isIntersecting) {
                        visible.set(entry.target.id, entry.boundingClientRect.top);
                    } else {
                        visible.delete(entry.target.id);
                    }
                }
                if (visible.size > 0) {
                    activeId = [...visible.entries()].sort(
                        (a, b) => Math.abs(a[1]) - Math.abs(b[1]),
                    )[0][0];
                }
            },
            { rootMargin: "-20% 0px -70% 0px", threshold: 0 },
        );
        for (const s of flat) {
            const el = document.getElementById(s.id);
            if (el) observer.observe(el);
        }
        return () => {
            observer.disconnect();
            window.removeEventListener("scroll", onScroll);
        };
    });

    // EXPERIMENTAL motion: stepped snap on the active indicator when it moves.
    // Scoped to the desktop rail (navEl) — the mobile popover is transient.
    $effect(() => {
        const id = activeId;
        if (!navEl) return;
        const el = navEl.querySelector(
            `a[href="#${id}"]`,
        ) as HTMLElement | null;
        if (el) snapIndicator(el);
    });

    function jump(e: MouseEvent, id: string) {
        e.preventDefault();
        const el = document.getElementById(id);
        if (!el) return;
        el.scrollIntoView({ behavior: "smooth", block: "start" });
        history.replaceState(null, "", `#${id}`);
        activeId = id;
        open = false; // close the mobile popover after a jump
    }

    function onWindowKeydown(e: KeyboardEvent) {
        if (e.key === "Escape") open = false;
    }
</script>

<svelte:window onkeydown={onWindowKeydown} />

<!-- Shared, muted section list (parents + one level of nesting). -->
{#snippet tocList()}
    <ul class="flex flex-col gap-2xs m-0 p-0 list-none">
        {#each sections as s}
            <li>
                <a
                    href={`#${s.id}`}
                    class={`block font-mono text-xs leading-normal no-underline pl-sm border-l-2 transition-all duration-150 ${
                        activeId === s.id
                            ? "text-accent border-accent"
                            : "text-subtle border-transparent hover:text-secondary"
                    }`}
                    onclick={(e) => jump(e, s.id)}>{s.label}</a
                >
                {#if s.children}
                    <ul class="flex flex-col gap-2xs m-0 mt-2xs p-0 list-none">
                        {#each s.children as c}
                            <li>
                                <a
                                    href={`#${c.id}`}
                                    class={`block font-mono text-2xs leading-normal no-underline pl-md border-l-2 transition-all duration-150 ${
                                        activeId === c.id
                                            ? "text-accent border-accent"
                                            : "text-subtle border-transparent hover:text-secondary"
                                    }`}
                                    onclick={(e) => jump(e, c.id)}>{c.label}</a
                                >
                            </li>
                        {/each}
                    </ul>
                {/if}
            </li>
        {/each}
    </ul>
{/snippet}

<!-- ≥1200px: fixed translucent right rail. -->
<nav
    bind:this={navEl}
    class={`hidden xl:!flex fixed right-lg top-1/2 [transform:translateY(-50%)] z-30 flex-col gap-xs max-w-56 px-md py-sm border border-color rounded-sm bg-surface/92 backdrop-blur-[12px] shadow-sm transition-opacity duration-300 ${
        scrolled ? "opacity-70 hover:opacity-100" : "opacity-0 pointer-events-none"
    }`}
    aria-label="Table of contents"
>
    <button
        type="button"
        class="flex items-center justify-between gap-sm w-full bg-transparent border-none p-0 cursor-pointer text-subtle"
        aria-expanded={!collapsed}
        onclick={() => (collapsed = !collapsed)}
    >
        <span class="font-mono text-2xs tracking-wider">TABLE OF CONTENTS</span>
        <svg
            class={`shrink-0 transition-transform duration-200 ${collapsed ? "-rotate-90" : ""}`}
            xmlns="http://www.w3.org/2000/svg"
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
        >
            <polyline points="6 9 12 15 18 9"></polyline>
        </svg>
    </button>

    <div
        class={`overflow-hidden transition-all duration-200 ${collapsed ? "max-h-0 opacity-0" : "max-h-[60vh] opacity-100"}`}
    >
        {@render tocList()}
    </div>
</nav>

<!-- <1200px: floating "contents" pill + popover. -->
<div class="xl:!hidden fixed bottom-3xl right-lg z-30 flex flex-col items-end gap-sm">
    {#if open}
        <div
            class="w-48 max-h-[55vh] overflow-y-auto px-md py-sm border border-color rounded-sm bg-surface/92 backdrop-blur-[12px] shadow-sm"
        >
            <span class="block font-mono text-2xs tracking-wider text-subtle mb-xs">TABLE OF CONTENTS</span>
            {@render tocList()}
        </div>
    {/if}

    <button
        type="button"
        class="flex items-center gap-xs px-sm py-xs rounded-full border border-color bg-surface/92 backdrop-blur-[12px] shadow-sm font-mono text-2xs tracking-wider text-subtle opacity-80 hover:opacity-100 transition-opacity duration-200"
        aria-expanded={open}
        aria-label="Table of contents"
        onclick={() => (open = !open)}
    >
        <svg
            xmlns="http://www.w3.org/2000/svg"
            width="13"
            height="13"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
        >
            <line x1="8" y1="6" x2="21" y2="6"></line>
            <line x1="8" y1="12" x2="21" y2="12"></line>
            <line x1="8" y1="18" x2="21" y2="18"></line>
            <line x1="3" y1="6" x2="3.01" y2="6"></line>
            <line x1="3" y1="12" x2="3.01" y2="12"></line>
            <line x1="3" y1="18" x2="3.01" y2="18"></line>
        </svg>
        <span>CONTENTS</span>
    </button>
</div>
