/**
 * Lazy loader for markdown post *components* — used by the universal
 * `+page.ts` load on /blog/[slug].
 *
 * WHY a separate module from meta.ts: a Svelte component can't be
 * serialized across the server→client boundary, so it must be returned
 * from a *universal* load (which re-runs in the browser). The post's
 * serializable meta (title, date, read time) comes from the server load
 * instead — only the component itself is resolved here. Keeping the lazy
 * glob in its own module means the client bundle only ever pulls in the
 * one post being viewed, as its own code-split chunk.
 */
import type { Component } from 'svelte';

// No `eager` here — each value is an async import function, so Vite
// code-splits every post into its own chunk, loaded on demand.
const modules = import.meta.glob<{ default: Component }>('./content/*.md');

export async function loadMarkdownComponent(slug: string): Promise<Component | null> {
	const loader = modules[`./content/${slug}.md`];
	if (!loader) return null;
	return (await loader()).default;
}
