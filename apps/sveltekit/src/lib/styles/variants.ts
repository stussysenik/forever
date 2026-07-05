// Centralized in @forever/core (OpenSpec 002 Phase 2). The CVA variant maps now
// live once in the framework-free core; this thin re-export keeps every existing
// `$lib/styles/variants` import path (and the `typography.ts` re-exports) working.
export { easing, badge, card, techLabel, link } from '@forever/core';
export type { EasingVariants } from '@forever/core';
