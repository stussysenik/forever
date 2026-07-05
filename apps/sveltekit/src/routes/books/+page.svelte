<script lang="ts">
    import { profile } from "$lib/data/content";
    import { heading, label } from "$lib/styles/typography";
    import { bookshelf } from "$lib/data/library";
    import CoverGrid from "$lib/components/library/CoverGrid.svelte";
</script>

<svelte:head>
    <title>Books · {profile.name}</title>
</svelte:head>

<div class="flex flex-col gap-xl max-w-4xl">
    <section>
        <div
            class="flex items-baseline gap-sm mb-lg pb-sm border-b border-color"
        >
            <span class="text-accent text-sm">◆</span>
            <h1 class={heading({ level: "section" })}>BOOKSHELF</h1>
        </div>
    </section>

    <div class="flex flex-col gap-2xl">
        {#each bookshelf as shelf (shelf.label)}
            <section>
                <h2
                    class={`${label({ size: "xs", upper: true, color: "muted" })} mb-md pb-2xs border-b border-color-subtle`}
                >
                    {shelf.label}
                </h2>
                <CoverGrid items={shelf.items} />
            </section>
        {/each}
    </div>
</div>
