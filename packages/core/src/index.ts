// @forever/core — framework-free design-system core.
// Phase 1 lifts only the theme machine (the proof-slice dependency). Phase 2
// lifts the remaining machines (font, command-palette, highlight), the CVA
// variant maps, and utils/* into this package — see OpenSpec 002 tasks.md.
export { themeMachine } from './machines/theme.js';
export type { Theme } from './machines/theme.js';
