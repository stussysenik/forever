<script lang="ts">
    import { profile } from "$lib/data/content";
    import { heading, text, label } from "$lib/styles/typography";

    const series = [
        {
            title: "STREET PHOTOGRAPHY",
            ratio: "16x9",
            color: "#1a2a3a",
            items: [
                "My favorite audio-visual work",
                // "Concrete geometries with standing water",
                // "Fluorescent light as natural element",
            ],
        },
        {
            title: "Magazine Studies",
            ratio: "3x4",
            color: "#2a1a2a",
            items: [
                "My favorite magazine",
                // "Subway car kinetic studies — the NYCT feeling",
                // "Pedestrian rhythm on Flatbush Avenue",
            ],
        },
        // {
        //     title: "Signal / Noise",
        //     ratio: "1x1",
        //     color: "#1a3a2a",
        //     items: [
        //         "FM transmitter interference patterns captured with SDR",
        //         "CRT decay — the last broadcast tubes",
        //         "Packet loss as aesthetic — fragmented transmission",
        //     ],
        // },
        // {
        //     title: "Praha Nocturnes",
        //     ratio: "4x3",
        //     color: "#3a2a1a",
        //     items: [
        //         "Karluv most at 4:00 AM — zero tourists",
        //         "Tram wires forming a catenary against winter sky",
        //         "Naplavka reflection series — river as mirror",
        //     ],
        // },
        // {
        //     title: "Interface Portraits",
        //     ratio: "7x5",
        //     color: "#2a3a1a",
        //     items: [
        //         "Screens photographed as landscape",
        //         "Code as texture — macro shots of terminal windows",
        //         "Circuit board topologies at 10x magnification",
        //     ],
        // },
    ];

    const ratioToPadding: Record<string, string> = {
        "1x1": "100%",
        "3x4": "133.33%",
        "4x6": "150%",
        "7x5": "71.42%",
        "16x9": "56.25%",
        "4x3": "75%",
        "6x4": "66.6%",
    };

    const equipment = [
        "Leica M6 · 35mm Summicron",
        "Hasselblad 500C/M · 80mm Planar",
        "Sony A7R V · 24-70 GM II",
        "iPhone 16 Pro — computational raw",
    ];
</script>

<svelte:head>
    <title>Photography · {profile.name}</title>
</svelte:head>

<article class="photo-container">
    <header class="photo-header">
        <div
            class="flex items-baseline gap-sm mb-sm pb-sm border-b border-color"
        >
            <span class="text-accent text-sm">&#9670;</span>
            <h1 class={heading({ level: "section" })}>PHOTOGRAPHY</h1>
            <span class={label({ size: "2xs", color: "subtle" })}
                >visual log</span
            >
        </div>
        <!-- <p
            class={text({ size: "sm", color: "secondary" })}
            style="max-width:50ch"
        >
            Photography as computational practice — the camera as sensor array,
            the frame as data structure. NYC and Prague as twin operating
            environments.
        </p> -->
    </header>

    <div class="photo-series-grid">
        {#each series as s, i}
            <article class="series-card" id="series-{i}">
                <div class="series-media-link">
                    <div
                        class="aspect-ratio-frame"
                        style="padding-bottom: {ratioToPadding[s.ratio] ||
                            '75%'}"
                    >
                        <div
                            class="aspect-ratio-fill"
                            style="background: {s.color}"
                        >
                            <div class="aspect-ratio-pattern"></div>
                            <span class="aspect-ratio-label">{s.ratio}</span>
                        </div>
                    </div>
                </div>
                <div class="series-info">
                    <h2
                        class={label({
                            size: "xs",
                            upper: true,
                            color: "muted",
                        })}
                    >
                        {s.title}
                    </h2>
                    <ul class="series-items">
                        {#each s.items as item}
                            <li
                                class={text({ size: "sm", color: "secondary" })}
                            >
                                {item}
                            </li>
                        {/each}
                    </ul>
                </div>
            </article>
        {/each}
    </div>

    <!-- <section class="equipment-section">
        <h2
            class={label({ size: "xs", upper: true, color: "subtle" })}
            style="margin-bottom:var(--space-sm)"
        >
            EQUIPMENT
        </h2>
        <ul class="equipment-list">
            {#each equipment as eq}
                <li
                    class={text({ size: "xs", family: "mono", color: "muted" })}
                >
                    {eq}
                </li>
            {/each}
        </ul>
    </section> -->
</article>

<style>
    .photo-container {
        max-width: 80rem;
        display: flex;
        flex-direction: column;
        gap: var(--space-2xl);
    }

    .photo-series-grid {
        display: grid;
        grid-template-columns: 1fr;
        gap: var(--space-2xl);
    }
    @media (min-width: 40em) {
        .photo-series-grid {
            grid-template-columns: repeat(2, 1fr);
        }
    }
    @media (min-width: 64em) {
        .photo-series-grid {
            grid-template-columns: repeat(3, 1fr);
        }
    }

    .series-card {
        display: flex;
        flex-direction: column;
        gap: var(--space-md);
    }

    .series-media-link {
        display: block;
        text-decoration: none;
    }

    .aspect-ratio-frame {
        position: relative;
        width: 100%;
        overflow: hidden;
        border-radius: 6px;
        border: 1px solid var(--border-color-subtle);
        transition:
            border-color 0.2s ease,
            transform 0.3s ease;
    }
    .aspect-ratio-frame:hover {
        border-color: var(--color-accent);
        transform: translateY(-2px);
    }
    .aspect-ratio-frame:hover .aspect-ratio-fill {
        transform: scale(1.03);
    }

    .aspect-ratio-fill {
        position: absolute;
        inset: 0;
        display: flex;
        align-items: center;
        justify-content: center;
        overflow: hidden;
        transition: transform 0.4s cubic-bezier(0.4, 0, 0.2, 1);
    }

    .aspect-ratio-pattern {
        position: absolute;
        inset: 0;
        opacity: 0.08;
        background-image:
            linear-gradient(
                45deg,
                rgba(255, 255, 255, 0.2) 25%,
                transparent 25%
            ),
            linear-gradient(
                -45deg,
                rgba(255, 255, 255, 0.2) 25%,
                transparent 25%
            ),
            linear-gradient(
                45deg,
                transparent 75%,
                rgba(255, 255, 255, 0.2) 75%
            ),
            linear-gradient(
                -45deg,
                transparent 75%,
                rgba(255, 255, 255, 0.2) 75%
            );
        background-size: 20px 20px;
        background-position:
            0 0,
            0 10px,
            10px -10px,
            -10px 0px;
    }

    .aspect-ratio-label {
        position: relative;
        font-family: var(--font-mono);
        font-size: var(--font-size-2xs);
        color: rgba(255, 255, 255, 0.35);
        letter-spacing: 0.15em;
    }

    .series-info {
        display: flex;
        flex-direction: column;
        gap: var(--space-xs);
        padding: 0 var(--space-xs);
    }

    .series-items {
        display: flex;
        flex-direction: column;
        gap: 2px;
        list-style: none;
        padding: 0;
    }

    .equipment-section {
        padding-top: var(--space-xl);
        border-top: 1px solid var(--border-color-subtle);
    }

    .equipment-list {
        display: flex;
        flex-wrap: wrap;
        gap: var(--space-sm) var(--space-xl);
        list-style: none;
        padding: 0;
    }
</style>
