import type { Component } from 'svelte';

/**
 * The story system speaks in BLOCKS, not fields. An entry is an ordered list
 * of heterogeneous blocks, and the renderer (StoryStage.svelte) switches on
 * `kind`. New media = a new kind here + a new branch there; existing entries
 * are untouched. This is what lets /story hold "anything" — prose, markdown
 * documents, images, video, embeds — without a schema rewrite each time.
 */
export type StoryBlock =
	/** A single paragraph of plain prose. */
	| { kind: 'text'; value: string }
	/** A self-hosted or remote image with required alt + optional caption. */
	| { kind: 'image'; src: string; alt: string; caption?: string }
	/** A video (mp4/webm); poster shows before play. */
	| { kind: 'video'; src: string; poster?: string; caption?: string }
	/** Raw embed markup (iframe / oEmbed). Trusted authored content only. */
	| { kind: 'embed'; html: string; caption?: string }
	/**
	 * A full markdown/svx document compiled by mdsvex — the flexible escape
	 * hatch. Because .svx can itself embed Svelte components, this one kind
	 * covers arbitrarily rich content. `component` is resolved from the glob
	 * in content.ts; null means the referenced file was missing.
	 */
	| { kind: 'doc'; component: Component | null };

export interface StoryEntry {
	/** Stable id, also the scroll anchor (#<id>). */
	id: string;
	/** ISO date — optional; entries without one read as timeless. */
	date?: string;
	/** Small label above the title (e.g. "FIELD NOTE", "BUILD LOG"). */
	kicker?: string;
	title: string;
	blocks: StoryBlock[];
}
