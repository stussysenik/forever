// Centralized in @forever/core (OpenSpec 002 Phase 2). Thin re-export so existing
// `$lib/machines/theme` import paths keep working while the single source of truth
// lives in the framework-free core package.
export { themeMachine } from '@forever/core';
export type { Theme } from '@forever/core';
