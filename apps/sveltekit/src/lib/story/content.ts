/**
 * The story registry — one central, ordered list that anything can join.
 *
 * Markdown/svx documents under ./entries/ are discovered automatically (eager
 * glob, so they're available synchronously to the page component, no extra
 * load step). Reference one by filename via `doc('name.md')`. Inline blocks
 * (text/image/video/embed) need no file at all. Add an entry here — or drop a
 * .md in ./entries/ and reference it — and it appears on /story in order.
 */
import type { Component } from 'svelte';
import type { StoryEntry } from './types';

// Eager: these compiled components ship with the page (the story set is small
// and curated). Mirrors the blog's mdsvex pipeline in svelte.config.js.
const docs = import.meta.glob<{ default: Component }>('./entries/*.{md,svx}', {
	eager: true
});

/** Resolve a story document component by filename, or null if absent. */
function doc(file: string): Component | null {
	return docs[`./entries/${file}`]?.default ?? null;
}

export const story: StoryEntry[] = [
	{
		id: 'origin',
		kicker: 'FIELD NOTE',
		date: '2026-06-13',
		title: 'Why a story, not a feed',
		blocks: [
			{
				kind: 'text',
				value:
					'A feed is a list. A story is a sequence — it decides what you see first, what it sits next to, and when it lets go. This page is the sequence: full-bleed sections that arrive as you scroll, each one free to be prose, a picture, a clip, or a whole document.'
			},
			// The doc block proves the markdown pipeline. If the file is missing
			// the entry still renders (component is null and is skipped).
			{ kind: 'doc', component: doc('hello-story.md') }
		]
	},
	{
		id: 'frame',
		kicker: 'STILL',
		title: 'A frame can carry an entry on its own',
		blocks: [
			{
				kind: 'image',
				src: '/covers/eternal-sunshine-of-the-spotless-mind.jpg',
				alt: 'Eternal Sunshine of the Spotless Mind',
				caption: 'memory, edited — Gondry, 2004'
			},
			{
				kind: 'text',
				value:
					'Images here are first-class blocks, not decoration. Drop one in, give it a caption, and the scroll does the rest.'
			}
		]
	}
];
