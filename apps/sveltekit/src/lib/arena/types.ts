// Normalized Are.na shapes for the /likes board.
//
// Are.na's v3 API returns richly-typed blocks (Image, Link, Text, Media,
// Embed, Attachment) with several image renditions and three description
// renderings. The page should never have to know any of that — it speaks
// only in `LikeBlock`. This module is the single contract between the
// (messy, external) Are.na payload and the (disciplined, internal) box system.
//
// Design note: we deliberately flatten to ONE block shape with a `kind`
// discriminator plus optional fields, rather than a strict TS union. The
// renderer is a small `{#if kind}` switch, so a flat shape keeps both the
// normalizer and the Svelte template essentialist — fewer types to thread,
// no casting at the call site.

export type BlockKind = 'image' | 'link' | 'embed' | 'text' | 'attachment';

/** A single image rendition chosen for the grid, with a 2x source for retina. */
export interface LikeImage {
	src: string;
	src2x: string | null;
	width: number;
	height: number;
	/** width / height. >1 is landscape, <1 is portrait. Drives grid spans. */
	aspectRatio: number;
	/** Compact blurhash string for a cheap placeholder; may be absent. */
	blurhash: string | null;
	alt: string | null;
}

/** One unit in the board. Every Are.na block normalizes to exactly this. */
export interface LikeBlock {
	id: number;
	kind: BlockKind;
	title: string | null;
	/** Plain-text body, only meaningful for `text` blocks (and link blurbs). */
	text: string | null;
	/** Outbound URL (source link, attachment, or the Are.na block permalink). */
	href: string | null;
	/** Display host, e.g. "youtube.com" — shown as the box's provenance line. */
	domain: string | null;
	image: LikeImage | null;
	/** True when the source is playable (video/audio embed); shows a ▶ affordance. */
	isVideo: boolean;
	createdAt: string;
}

/** Board-level metadata for the header + "actively updating" stamp. */
export interface LikeChannel {
	title: string;
	description: string | null;
	slug: string;
	/** Number of contents — the "{N} things" count. */
	length: number;
	/** ISO timestamp of the last Are.na edit — powers "updated X ago". */
	updatedAt: string;
	/** Canonical Are.na web URL for the board. */
	url: string;
}

/**
 * The whole payload the page consumes. `ok: false` carries a human-readable
 * `error` so the UI can show a calm fallback instead of a 500 — a private
 * board, a missing token, or an Are.na outage should never break the page.
 */
export interface LikesData {
	channel: LikeChannel | null;
	blocks: LikeBlock[];
	ok: boolean;
	error: string | null;
}

/**
 * A lightweight directory entry for /likes/miscellaneous — enough to render a
 * channel card and link into the full view, without fetching every block.
 */
export interface ChannelSummary {
	title: string;
	slug: string;
	/** Number of contents (the "{N} things" count). */
	length: number;
	/** ISO timestamp of the last Are.na edit — powers "updated X ago". */
	updatedAt: string;
	/** Only publicly-viewable states reach the UI. */
	visibility: 'public' | 'closed';
}

/** The /likes/miscellaneous payload: a list with the same calm-fallback contract. */
export interface ChannelListData {
	channels: ChannelSummary[];
	ok: boolean;
}
