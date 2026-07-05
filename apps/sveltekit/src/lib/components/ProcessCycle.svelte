<script lang="ts">
    // Shared IMAGINE → RE-THINK → SHIP cycle diagram. Single source of truth for
    // both the /process route and the home #process section, so they always match.
    // Geometry ported from the original portfolio-forever process cycle
    // (clj/portfolio/sections/process.cljs → ProcessSection.svelte).

    // `compact` shrinks the max width for the inline home teaser.
    let { compact = false }: { compact?: boolean } = $props();

    const phases = ["IMAGINE", "RE-THINK", "SHIP"];

    const rectWidth = 180;
    const rectHeight = 60;
    const rectX = 80;
    const phaseSpacing = 100;
    const firstY = 20;
    const centerX = rectX + rectWidth / 2;
    const cycleMargin = 60;
    const cycleX = 40;

    const lastPhaseY = firstY + (phases.length - 1) * phaseSpacing;
    const viewBoxHeight = lastPhaseY + rectHeight + cycleMargin;
    const firstMidY = firstY + rectHeight / 2;
    const cycleBottom = lastPhaseY + rectHeight + (cycleMargin - 20);

    const ariaLabel = `Process: ${phases.join(", ")}`;
</script>

<div class="process-cycle" class:compact>
    <svg class="process-svg" viewBox="0 0 300 {viewBoxHeight}" aria-label={ariaLabel}>
        <defs>
            <marker
                id="arrowhead"
                markerWidth="10"
                markerHeight="7"
                refX="9"
                refY="3.5"
                orient="auto"
            >
                <polygon points="0 0, 10 3.5, 0 7" fill="currentColor" />
            </marker>
        </defs>

        <g
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
        >
            {#each phases as label, i}
                {@const y = firstY + i * phaseSpacing}
                <rect x={rectX} {y} width={rectWidth} height={rectHeight} />
                <text
                    x={centerX}
                    y={y + rectHeight / 2 + 8}
                    fill="currentColor"
                    stroke="none"
                    text-anchor="middle"
                    font-family="monospace"
                    font-weight="bold"
                    font-size="24"
                >{label}</text>

                {#if i < phases.length - 1}
                    <line
                        x1={centerX}
                        y1={y + rectHeight}
                        x2={centerX}
                        y2={y + phaseSpacing}
                        marker-end="url(#arrowhead)"
                    />
                {/if}
            {/each}

            <!-- Feedback loop: bottom of SHIP → down → left → up → into left of IMAGINE -->
            <line x1={centerX} y1={lastPhaseY + rectHeight} x2={centerX} y2={cycleBottom} />
            <path
                d="M {centerX} {cycleBottom} L {cycleX} {cycleBottom} L {cycleX} {firstMidY} L {rectX - 10} {firstMidY}"
                marker-end="url(#arrowhead)"
            />
        </g>
    </svg>
</div>

<style>
    .process-cycle {
        display: flex;
        justify-content: center;
        align-items: center;
        width: 100%;
        padding: var(--space-2xl, 4rem) var(--space-md, 1rem);
    }
    /* Inline teaser variant: tighter footprint, centered on every screen */
    .process-cycle.compact {
        justify-content: center;
        padding: var(--space-md, 1rem) 0;
    }

    .process-svg {
        width: 100%;
        /* The full /process treatment AND the home centerpiece: large enough to
           read as the emblem it is, not a footnote diagram. */
        max-width: 480px;
        height: auto;
        color: var(--color-text, currentColor);
    }
    .process-cycle.compact .process-svg {
        max-width: 240px;
    }

    /* Presentation attributes (font-size="24") lose to any matching CSS rule,
       and a global `text { … }` rule blows the labels up. Pin them in user
       units so they scale with the viewBox on every screen size. */
    .process-svg text {
        font-size: 24px;
        font-family: var(--font-mono, monospace);
        font-weight: 700;
    }
</style>
