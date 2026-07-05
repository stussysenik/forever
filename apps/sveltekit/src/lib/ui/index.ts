// Thin Svelte wrappers over the @forever/ui-lit primitives (OpenSpec 002 Phase 2).
// App code imports from `$lib/ui` and stays idiomatic Svelte; the Web Component
// seam is invisible here. Adopt these incrementally — the native views and the
// existing `$lib/components/*` keep working unchanged.
export { default as Button } from './Button.svelte';
export { default as Badge } from './Badge.svelte';
export { default as Card } from './Card.svelte';
export { default as Tag } from './Tag.svelte';
export { default as Divider } from './Divider.svelte';
export { default as CommandPalette } from './CommandPalette.svelte';
export { default as FontSwitcher } from './FontSwitcher.svelte';
export { default as TableOfContents } from './TableOfContents.svelte';
