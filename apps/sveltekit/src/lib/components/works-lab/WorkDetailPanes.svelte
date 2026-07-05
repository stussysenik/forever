<script lang="ts">
    // EXPERIMENTAL PROTOTYPE — design exploration for OpenSpec change 001
    // (works-interaction-prototypes). NOT used by canonical /works. Safe to delete
    // along with the rest of src/lib/components/works-lab/.
    //
    // The detail UI shared by every prototype: live interactive site (left) + artist
    // statement (right). Layout-agnostic — fills its container; the parent sizes it.
    import type { Work } from "$lib/data/works";
    import { heading, text, label, techLabel } from "$lib/styles/typography";

    interface Props {
        work: Work;
        /** Stack the panes vertically (site over statement) instead of side by side. */
        stacked?: boolean;
    }
    let { work, stacked = false }: Props = $props();

    const prettyUrl = (u: string) => u.replace(/^https?:\/\//, "").replace(/\/$/, "");
</script>

<div class={`grid gap-lg h-full ${stacked ? "grid-cols-1" : "grid-cols-1 lg:grid-cols-[1.7fr_1fr]"}`}>
    <!-- Live, interactive site -->
    <div class="relative rounded-md overflow-hidden border border-color bg-bg-alt min-h-[15rem] h-full">
        {#if work.embed === "iframe"}
            <!-- Skeleton sits behind so a CSP-blocked frame (e.g. BYOA on localhost) isn't a void. -->
            <div class="absolute inset-0 flex items-center justify-center">
                <span class={label({ size: "2xs", color: "subtle", upper: true })}>loading live demo…</span>
            </div>
            <iframe
                src={work.url}
                title={work.title}
                loading="lazy"
                allow={work.allow}
                referrerpolicy="strict-origin-when-cross-origin"
                sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
                class="absolute inset-0 w-full h-full border-none bg-bg-alt"
            ></iframe>
        {:else}
            <div class="absolute inset-0 flex flex-col items-center justify-center gap-md pa4 text-center">
                <span class={label({ size: "2xs", color: "subtle", upper: true })}>Runs behind authentication</span>
                <a
                    href={work.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    class="inline-flex items-center gap-xs font-mono text-sm font-500 px-md py-sm rounded-md bg-accent text-bg hover:bg-accent-hover transition-colors no-underline"
                >Launch {work.title.split(":")[0]} ↗</a>
                <span class={`${text({ size: "xs", color: "muted" })} measure-narrow`}>Opens the live app in a new tab.</span>
            </div>
        {/if}
    </div>

    <!-- Statement -->
    <div class="flex flex-col gap-lg lg:overflow-y-auto pr-xs">
        <div class="flex flex-col gap-xs">
            <h2 class={heading({ level: "page" })}>{work.title}</h2>
            <div class="flex items-center gap-sm flex-wrap">
                {#if work.category}
                    <span class={`${label({ size: "2xs", color: "subtle" })} lowercase`}>{work.category}</span>
                    <span class="text-text-subtle text-2xs">·</span>
                {/if}
                <a
                    href={work.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    class="inline-flex items-center gap-xs font-mono text-2xs text-text-subtle hover:text-accent transition-colors no-underline"
                >{prettyUrl(work.url)} ↗</a>
            </div>
        </div>

        <section class="flex flex-col gap-sm">
            <h3 class={label({ size: "2xs", color: "accent", upper: true })}>Statement</h3>
            <p class={`${text({ size: "sm", color: "secondary", leading: "relaxed" })} measure-wide`}>{work.statement}</p>
        </section>

        {#if work.research}
            <section class="flex flex-col gap-sm">
                <h3 class={label({ size: "2xs", color: "accent", upper: true })}>Research</h3>
                <p class={`${text({ size: "sm", color: "secondary", leading: "relaxed" })} measure-wide`}>{work.research}</p>
            </section>
        {/if}

        {#if work.materials?.length}
            <section class="flex flex-col gap-sm">
                <h3 class={label({ size: "2xs", color: "accent", upper: true })}>Materials</h3>
                <div class="flex flex-wrap gap-xs">
                    {#each work.materials as m}
                        <span class={techLabel()}>{m}</span>
                    {/each}
                </div>
            </section>
        {/if}

        {#if work.media?.length}
            <section class="flex flex-col gap-sm">
                <h3 class={label({ size: "2xs", color: "accent", upper: true })}>Media</h3>
                <div class="grid grid-cols-2 gap-sm">
                    {#each work.media as md}
                        <figure class="flex flex-col gap-2xs m-0">
                            {#if md.type === "video"}
                                <video src={md.src} poster={md.poster} controls playsinline class="w-full rounded-sm border border-subtle">
                                    <track kind="captions" />
                                </video>
                            {:else}
                                <img src={md.src} alt={md.caption ?? work.title} loading="lazy" class="w-full rounded-sm border border-subtle" />
                            {/if}
                            {#if md.caption}
                                <figcaption class={label({ size: "2xs", color: "subtle" })}>{md.caption}</figcaption>
                            {/if}
                        </figure>
                    {/each}
                </div>
            </section>
        {/if}
    </div>
</div>
