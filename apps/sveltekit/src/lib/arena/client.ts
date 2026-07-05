// Server-only Are.na v3 client for the /likes board.
//
// WHY v3 (not the classic v2 public API): the `friendly-reminder` channel is
// private, and the personal access token we hold authenticates ONLY against
// `api.are.na/v3` (v2 rejects it with 401 "Invalid credentials"). So we read
// v3 with a Bearer header. The token lives in `$env/dynamic/private`, which
// SvelteKit refuses to bundle into client code — it never reaches the browser.
//
// This module exposes one function, `fetchLikes(fetch)`, returning the fully
// normalized `LikesData`. Both the page `load()` and the polling endpoint call
// it, so there is exactly one place that knows Are.na's wire format.

import { env } from '$env/dynamic/private';
import type {
	BlockKind,
	ChannelListData,
	ChannelSummary,
	LikeBlock,
	LikeChannel,
	LikeImage,
	LikesData
} from './types';

const BASE = 'https://api.are.na/v3';
const SLUG = 'friendly-reminder-z4qccthimes';
const OWNER = 'stussy-senik'; // the only account whose channels we ever surface
const OWNER_ID = 593377; // guards against connected-but-not-owned channels in /contents
const PER_PAGE = 100;
const MAX_PAGES = 20; // safety rail; a personal board is nowhere near 2000 blocks

/** Minimal typed view of the bits of an Are.na block we actually read. */
type RawRendition = { src: string; src_2x?: string; width?: number; height?: number };
type RawImage = {
	src?: string;
	medium?: RawRendition;
	large?: RawRendition;
	aspect_ratio?: number;
	width?: number;
	height?: number;
	blurhash?: string | null;
	alt_text?: string | null;
};
type RawBlock = {
	id: number;
	type: string; // Image | Link | Text | Media | Embed | Attachment | Channel
	base_type?: string;
	title?: string | null;
	content?: string | null;
	description?: { plain?: string | null } | null;
	source?: { url?: string | null; provider?: { name?: string | null } | null } | null;
	embed?: { type?: string | null } | null;
	attachment?: { url?: string | null } | null;
	image?: RawImage | null;
	created_at: string;
};

async function arena(path: string, fetchFn: typeof fetch): Promise<any> {
	const token = env.ARENA_PERSONAL_ACCESS_TOKEN;
	if (!token) throw new Error('ARENA_PERSONAL_ACCESS_TOKEN is not set');
	const res = await fetchFn(`${BASE}${path}`, {
		headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' }
	});
	if (!res.ok) throw new Error(`Are.na ${path} → HTTP ${res.status}`);
	return res.json();
}

/** Best-effort host extraction for the box's provenance line. */
function hostOf(url: string | null | undefined): string | null {
	if (!url) return null;
	try {
		return new URL(url).hostname.replace(/^www\./, '');
	} catch {
		return null;
	}
}

/** Map an Are.na block `type` to our internal `kind`. */
function kindOf(raw: RawBlock): BlockKind {
	switch (raw.type) {
		case 'Image':
			return 'image';
		case 'Text':
			return 'text';
		case 'Link':
			return 'link';
		case 'Attachment':
			return 'attachment';
		case 'Embed':
		case 'Media':
			return 'embed';
		default:
			// Unknown/new type: fall back by what data it carries.
			return raw.image ? 'image' : 'text';
	}
}

/** Pick the grid rendition (≈1200px) with a retina 2x, plus aspect ratio. */
function normalizeImage(img: RawImage | null | undefined): LikeImage | null {
	if (!img) return null;
	const pick = img.medium ?? img.large;
	const src = pick?.src ?? img.src;
	if (!src) return null;
	const width = pick?.width ?? img.width ?? 0;
	const height = pick?.height ?? img.height ?? 0;
	const aspectRatio = img.aspect_ratio ?? (width && height ? width / height : 1);
	return {
		src,
		src2x: pick?.src_2x ?? null,
		width,
		height,
		aspectRatio,
		blurhash: img.blurhash ?? null,
		alt: img.alt_text ?? null
	};
}

function normalizeBlock(raw: RawBlock): LikeBlock | null {
	if (raw.base_type === 'Channel') return null; // nested channels aren't "likes"
	const kind = kindOf(raw);
	const href = raw.source?.url ?? raw.attachment?.url ?? `https://www.are.na/block/${raw.id}`;
	const text = raw.description?.plain ?? raw.content ?? null;
	return {
		id: raw.id,
		kind,
		title: raw.title?.trim() || null,
		text: text?.trim() || null,
		href,
		domain: raw.source?.provider?.name ?? hostOf(raw.source?.url),
		image: normalizeImage(raw.image),
		isVideo: raw.embed?.type === 'video' || raw.type === 'Media',
		createdAt: raw.created_at
	};
}

function normalizeChannel(meta: any): LikeChannel {
	const slug: string = meta.slug ?? SLUG;
	const ownerSlug: string | undefined = meta.owner?.slug;
	return {
		title: meta.title ?? 'friendly reminder',
		description: meta.description?.plain ?? null,
		slug,
		length: meta.counts?.contents ?? meta.counts?.blocks ?? 0,
		updatedAt: meta.updated_at ?? new Date(0).toISOString(),
		url: ownerSlug ? `https://www.are.na/${ownerSlug}/${slug}` : `https://www.are.na/block/${meta.id}`
	};
}

const FALLBACK: LikesData = { channel: null, blocks: [], ok: false, error: 'unavailable' };

/**
 * Core loader for any single channel by slug. Never throws.
 *
 * `requirePublic` is the security boundary for the public [channel] route: our
 * token can read PRIVATE channels too, so without this guard a guessed slug
 * would leak a private board. When set, a private channel (or a 4xx — missing /
 * forbidden) resolves to `null`, which the route turns into a 404. When unset
 * (the owner's own /likes board), any failure resolves to the calm `{ ok:false }`
 * fallback instead.
 *
 * Pass SvelteKit's request-scoped `fetch` so SSR fetches are traced and deduped.
 */
async function loadChannel(
	slug: string,
	fetchFn: typeof fetch,
	requirePublic: boolean
): Promise<LikesData | null> {
	let meta: any;
	try {
		meta = await arena(`/channels/${slug}`, fetchFn);
	} catch (err) {
		const msg = (err as Error).message;
		console.error(`[arena] channel "${slug}" meta failed:`, msg);
		// A 4xx on a public lookup means "no such public channel" → 404.
		if (requirePublic && /HTTP 4\d\d/.test(msg)) return null;
		return requirePublic ? null : FALLBACK;
	}

	// Security guard: never expose a private channel through the public route.
	if (requirePublic && meta?.visibility === 'private') return null;

	try {
		const blocks: LikeBlock[] = [];
		for (let page = 1; page <= MAX_PAGES; page++) {
			const res = await arena(`/channels/${slug}/contents?per=${PER_PAGE}&page=${page}`, fetchFn);
			for (const raw of res.data as RawBlock[]) {
				const block = normalizeBlock(raw);
				if (block) blocks.push(block);
			}
			if (!res.meta?.has_more_pages) break;
		}
		return { channel: normalizeChannel(meta), blocks, ok: true, error: null };
	} catch (err) {
		// Meta was fine but contents hiccuped — keep the header, drop to fallback.
		console.error(`[arena] channel "${slug}" contents failed:`, (err as Error).message);
		return { channel: normalizeChannel(meta), blocks: [], ok: false, error: 'unavailable' };
	}
}

/**
 * Fetch + normalize the friendly-reminder board (the /likes home). Never throws:
 * on any failure it resolves to `{ ok:false }` so the page renders a calm
 * fallback instead of a 500.
 */
export async function fetchLikes(fetchFn: typeof fetch = fetch): Promise<LikesData> {
	return (await loadChannel(SLUG, fetchFn, false)) ?? FALLBACK;
}

/**
 * Fetch one publicly-viewable channel for /likes/[channel]. Returns `null` for
 * a private / non-existent slug so the route can 404 — see `requirePublic` above.
 */
export function fetchChannel(slug: string, fetchFn: typeof fetch = fetch): Promise<LikesData | null> {
	return loadChannel(slug, fetchFn, true);
}

/**
 * List the owner's publicly-viewable channels (visibility public|closed) that
 * actually have content. Future channels appear automatically — the page mirrors
 * Are.na visibility, so curation happens there, not in code. Never throws.
 */
export async function fetchChannelList(fetchFn: typeof fetch = fetch): Promise<ChannelListData> {
	try {
		const seen = new Set<string>();
		const channels: ChannelSummary[] = [];
		for (let page = 1; page <= MAX_PAGES; page++) {
			const res = await arena(`/users/${OWNER}/contents?per=${PER_PAGE}&page=${page}`, fetchFn);
			for (const c of (res.data ?? []) as any[]) {
				if (c.type !== 'Channel' || c.owner?.id !== OWNER_ID) continue;
				if (c.visibility !== 'public' && c.visibility !== 'closed') continue;
				const length: number = c.counts?.contents ?? c.length ?? 0;
				if (length < 1 || seen.has(c.slug)) continue;
				seen.add(c.slug);
				channels.push({
					title: c.title ?? c.slug,
					slug: c.slug,
					length,
					updatedAt: c.updated_at ?? new Date(0).toISOString(),
					visibility: c.visibility
				});
			}
			if (!res.meta?.has_more_pages) break;
		}
		// Most recently active first.
		channels.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
		return { channels, ok: true };
	} catch (err) {
		console.error('[arena] fetchChannelList failed:', (err as Error).message);
		return { channels: [], ok: false };
	}
}
