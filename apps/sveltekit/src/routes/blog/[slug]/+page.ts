/**
 * Universal half of the post page: attaches the non-serializable part.
 *
 * Universal loads re-run in the browser, so they may return live values —
 * here, the mdsvex-compiled Svelte component for markdown posts. Sanity
 * posts pass through untouched (their PortableText body is plain JSON and
 * already arrived via the server load).
 */
import { error } from '@sveltejs/kit';
import type { Component } from 'svelte';
import { loadMarkdownComponent } from '$lib/posts/load';
import type { PageServerData } from './$types';

export async function load({ data }: { data: PageServerData }) {
	let markdownBody: Component | null = null;
	if (data.markdownMeta) {
		markdownBody = await loadMarkdownComponent(data.markdownMeta.slug);
		if (!markdownBody) error(404, 'Post not found');
	}
	return { ...data, markdownBody };
}
