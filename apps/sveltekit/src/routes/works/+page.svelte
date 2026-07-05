<script lang="ts">
    import { profile } from "$lib/data/content";
    import { heading, text, label } from "$lib/styles/typography";

    interface Project {
        title: string;
        url: string;
        category?: string;
        preview?: string;
        // `launch` tiles can be neither framed (X-Frame-Options: DENY) nor
        // screenshotted into something meaningful (the only public view is an
        // auth wall) — so they skip the embed entirely and show a clean launch
        // panel instead of a dead login screenshot.
        launch?: boolean;
        // `embedScale` renders the iframe at a wider *logical* viewport, then
        // scales it down to fit the tile (e.g. 0.4 → a 2.5×-wider viewport).
        // Use it for apps whose desktop layout has multiple columns that would
        // otherwise collapse to one in a narrow tile — so the preview shows the
        // whole composition (both left and right sections) rather than a sliver.
        embedScale?: number;
        // `hidden` keeps the entry in the source list but pulls it from the
        // rendered grid — used to temporarily pull a tile without deleting its
        // config. Flip back to false (or drop the flag) to restore it.
        hidden?: boolean;
    }

    const projects: Project[] = [
        {
            title: "clean typewriter",
            url: "https://clean-writer.vercel.app",
            category: "tool",
        },
        {
            title: "iPod emulator",
            url: "https://ipod-music.vercel.app/3d",
            category: "tool",
        },
        {
            title: "AR dance game filter",
            url: "https://bboy-filter.vercel.app",
            category: "AR/XR",
            hidden: true, // temporarily pulled from /works
        },
        {
            title: "FYOA: Find your own answer",
            url: "https://perplexica.stussysenik.com",
            category: "music",
            // GitHub-auth-gated + sends X-Frame-Options: DENY, so it can be
            // neither framed nor screenshotted into anything but a login wall.
            // Show a clean launch panel rather than a dead auth screenshot.
            launch: true,
            hidden: true, // temporarily pulled from /works
        },
        {
            title: "Spinning wheel AR filter",
            url: "https://spinning-wheel-filter.vercel.app",
            category: "AR/XR",
            hidden: true, // temporarily pulled from /works
        },
        {
            title: "BYOA: Build your own algorithm",
            // /guest drops visitors into a read-only, media-rich demo and sends
            // CSP frame-ancestors allowing this portfolio to embed it live
            // (no login wall, no X-Frame-Options block) — so it uses the iframe
            // branch below instead of a static screenshot.
            url: "https://curate-your-own-network.stussysenik.com/guest",
            category: "personal software",
            hidden: true, // temporarily pulled from /works
        },
        {
            title: "DVD corner classic",
            url: "https://dvd-video-animation.vercel.app",
            category: "art",
        },
        {
            title: "Untangle your problem",
            url: "https://uyr-problem.vercel.app",
            category: "tool",
            // Two-column desktop layout (intro/left + input stream/right) that
            // collapses in a narrow tile — render it at a wider viewport so both
            // sections show in the preview.
            embedScale: 0.4,
        },
        {
            title: "checklisting..",
            url: "https://infinite-checklist.vercel.app",
            category: "tool",
        },
        {
            title: "PH-213 physics course visualizations",
            // Root = the Waves tab: animated red/blue/green superposition curves
            // (the most dynamic of the three sims — it moves in the tile). Render
            // at a wider logical viewport (~1120px via embedScale) so the wave
            // canvas fills the frame instead of the header/intro text wall that
            // dominates a narrow 16:10 viewport.
            url: "https://ph213.vercel.app",
            category: "science",
            embedScale: 0.5,
        },
        {
            title: "creative block flashcard",
            url: "https://creative-block.vercel.app",
            category: "art",
        },
        {
            title: "@WAVELENGTH RADIO",
            url: "https://wavelength-radio.vercel.app",
            category: "music DJ",
        },
    ];

    // The grid renders only the visible tiles; `hidden` entries stay in the
    // source list above (config intact) but are pulled from display.
    const visibleProjects = projects.filter((p) => !p.hidden);

    // Controlled, chronological loading: tiles reveal strictly in order,
    // top-to-bottom. Only the tile at `gate` (and everything before it) is
    // allowed to start loading; the next one starts only once the current one
    // *settles* — onload, onerror, or a timeout. This keeps the reveal ordered
    // and stops a single blocked/missing embed from spinning forever.
    let loaded: Record<number, boolean> = $state({});
    let errored: Record<number, boolean> = $state({});
    let gate = $state(0);

    function settle(i: number) {
        if (loaded[i]) return;
        loaded[i] = true;
        if (i >= gate) gate = i + 1; // open the gate for the next tile in sequence
    }

    function fail(i: number) {
        errored[i] = true; // a missing/broken embed → show the launch panel, not an endless shimmer
        settle(i);
    }

    // Safety valve: a cross-origin iframe (or a 500'd preview) may never fire
    // onload. Give the active tile a grace period, then advance so the chain
    // can't stall the tiles below it.
    $effect(() => {
        const active = gate;
        if (active >= visibleProjects.length || loaded[active]) return;
        // Launch tiles have no async embed to wait on — settle them at once so
        // the chain flows straight through instead of burning the grace period.
        const delay = visibleProjects[active].launch ? 0 : 5000;
        const t = setTimeout(() => settle(active), delay);
        return () => clearTimeout(t);
    });
</script>

<svelte:head>
    <title>Works | {profile.name}</title>
    <meta
        name="description"
        content="Live project showcases by {profile.name}"
    />
</svelte:head>

<section class="mb-section-gap">
    <div class="flex items-baseline gap-sm mb-xl pb-sm border-b border-color">
        <span class="text-accent text-sm">◆</span>
        <h1 class={heading({ level: "section" })}>WORKS</h1>
        <!-- <span class={`${label({ size: "2xs", color: "subtle" })} ml-auto`}
            >live embeds · {projects.length} projects</span
        > -->
    </div>
    <div class="grid grid-cols-1 md:grid-cols-2 gap-xl">
        {#each visibleProjects as project, i}
            <div class="flex flex-col gap-sm">
                <div
                    class="relative aspect-[16/10] rounded-md overflow-hidden border border-color bg-surface shadow-sm transition-shadow hover:shadow-md"
                >
                    {#if project.launch}
                        <!-- Launch panel: can't be framed or screenshotted, so
                             go straight to a clean "Visit →" card. -->
                        <a
                            href={project.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            class="absolute inset-0 flex items-center justify-center bg-bg-alt no-underline z-2 transition-colors hover:bg-black/5"
                        >
                            <span
                                class="font-mono text-sm font-medium text-text bg-surface border border-color px-lg py-sm rounded-sm shadow-sm transition-transform hover:translate-y-[-1px]"
                                >Visit →</span
                            >
                        </a>
                    {:else if project.preview && !errored[i]}
                        <!-- Static preview: only set src once this tile reaches
                             the gate, so previews load in sequence too. -->
                        <a
                            href={project.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            class="absolute inset-0 block"
                        >
                            {#if i <= gate}
                                <img
                                    src={project.preview}
                                    alt={project.title}
                                    class="w-full h-full object-cover object-top"
                                    onload={() => settle(i)}
                                    onerror={() => fail(i)}
                                />
                            {/if}
                        </a>
                    {:else if !project.preview && !errored[i]}
                        {#if i <= gate}
                            <iframe
                                src={project.url}
                                title={project.title}
                                loading="lazy"
                                sandbox="allow-scripts allow-same-origin"
                                referrerpolicy="strict-origin-when-cross-origin"
                                class="absolute inset-0 w-full h-full border-none pointer-events-none"
                                style={project.embedScale
                                    ? `width:${100 / project.embedScale}%;height:${100 / project.embedScale}%;transform:scale(${project.embedScale});transform-origin:top left;`
                                    : undefined}
                                onload={() => settle(i)}
                                onerror={() => fail(i)}
                                tabindex="-1"
                            ></iframe>
                        {/if}
                        <a
                            href={project.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            class="absolute inset-0 flex items-center justify-center bg-transparent no-underline z-2 transition-colors hover:bg-black/15"
                        >
                            <span
                                class="font-mono text-sm font-medium text-white bg-black/70 px-lg py-sm rounded-sm opacity-0 translate-y-1 transition-all hover:opacity-100 hover:translate-y-0"
                                >Visit →</span
                            >
                        </a>
                    {:else}
                        <!-- Embed couldn't load (missing preview / blocked frame)
                             — degrade to a clear launch panel instead of a dead tile. -->
                        <a
                            href={project.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            class="absolute inset-0 flex items-center justify-center bg-bg-alt no-underline z-2 transition-colors hover:bg-black/5"
                        >
                            <span
                                class="font-mono text-sm font-medium text-text bg-surface border border-color px-lg py-sm rounded-sm shadow-sm transition-transform hover:translate-y-[-1px]"
                                >Visit →</span
                            >
                        </a>
                    {/if}
                    {#if !loaded[i]}
                        <div class="absolute inset-0 bg-bg-alt z-1">
                            <div
                                class="absolute inset-0 bg-gradient-to-r from-transparent via-surface to-transparent bg-[length:200%_100%] animate-shimmer"
                            ></div>
                        </div>
                    {/if}
                </div>
                <div class="flex items-baseline justify-between gap-sm px-xs">
                    <span
                        class={text({
                            size: "sm",
                            weight: "medium",
                            color: "text",
                        })}>{project.title}</span
                    >
                    {#if project.category}
                        <span
                            class={`${label({ size: "2xs", color: "subtle" })} lowercase`}
                            >{project.category}</span
                        >
                    {/if}
                </div>
            </div>
        {/each}
    </div>
</section>

<style>
    @keyframes shimmer {
        0% {
            background-position: 200% 0;
        }
        100% {
            background-position: -200% 0;
        }
    }
    .animate-shimmer {
        animation: shimmer 1.8s ease-in-out infinite;
    }
</style>
