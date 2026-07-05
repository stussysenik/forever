// @forever/core — framework-free design-system core.
//
// The expensive, re-authored-every-rebuild logic layer, authored once:
//   - xstate machines (no @xstate/svelte binding — hosts bind however they like)
//   - CVA variant maps (pure props → class logic)
//   - framework-free utils
//
// Phase 1 lifted only the theme machine (the proof-slice dependency).
// Phase 2 lifts the remaining machines, variant maps, and the genuinely
// portable utils — see OpenSpec 002 tasks.md.
//
// Deliberately NOT lifted: utils/motion.ts (SvelteKit-coupled via $app/environment
// + $lib aliases, GSAP-bound, and flagged experimental/temporary) stays native in
// apps/sveltekit per the "GSAP set-pieces stay native" non-goal.

// ── machines ──────────────────────────────────────────────────────────────
export { themeMachine } from './machines/theme.js';
export type { Theme } from './machines/theme.js';
export { fontMachine } from './machines/font.js';
export type { Font } from './machines/font.js';
export { commandPaletteMachine } from './machines/command-palette.js';
export type { Command } from './machines/command-palette.js';
export { highlightMachine } from './machines/highlight.js';
export type { HighlightColor } from './machines/highlight.js';

// ── variant maps (props → class) ──────────────────────────────────────────
export { easing, badge, card, techLabel, link } from './styles/variants.js';
export type { EasingVariants } from './styles/variants.js';

// ── utils ─────────────────────────────────────────────────────────────────
export { relativeTime } from './utils/time.js';
export { overlapDetector } from './utils/overlap-detector.js';
