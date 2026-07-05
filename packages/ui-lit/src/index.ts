// @forever/ui-lit — portable Lit primitives + chrome.
// Importing this module has the side effect of registering the custom elements,
// so a host can `import '@forever/ui-lit'` (browser-only) and then use the tags.
//
// Phase 1: ThemeSwitcher (the proof slice) + MachineController.
// Phase 2: Button / Badge / Card / Tag / Divider primitives.
//          + CommandPalette, FontSwitcher, TableOfContents chrome.
export { ThemeSwitcher } from './theme-switcher.js';
export { MachineController } from './machine-controller.js';
export { Button } from './button.js';
export { Badge } from './badge.js';
export { Card } from './card.js';
export { Tag } from './tag.js';
export { Divider } from './divider.js';
export { CommandPalette, type PaletteItem } from './command-palette.js';
export { FontSwitcher } from './font-switcher.js';
export { TableOfContents, type TocSection } from './table-of-contents.js';
