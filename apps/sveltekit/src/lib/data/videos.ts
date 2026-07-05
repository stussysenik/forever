/**
 * Films & clips — the source for /likes/videos. Each entry carries its real
 * YouTube publish date; the page displays the year and runs newest-first, so
 * the order is data-driven, never hand-positioned.
 */
export interface Video {
	/** YouTube watch id (the `v=` value) */
	id: string;
	title: string;
	/** ISO publish date — drives both the displayed year and the running order. */
	publishedAt: string;
}

export const videos: Video[] = [
	{ id: 'olEXB4TIB3o', title: 'FC Prasata 2020/21', publishedAt: '2020-10-26' },
	{ id: 'jW1lClfeemc', title: 'for you to be here.', publishedAt: '2020-08-14' }
];

/** Newest-first by publish date — the canonical running order. */
export const videosByDate = (): Video[] =>
	[...videos].sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());

/** Display year for a video. */
export const videoYear = (v: Video): number => new Date(v.publishedAt).getFullYear();

/** Privacy-friendly embed URL for a given video id. */
export const embedUrl = (id: string): string => `https://www.youtube-nocookie.com/embed/${id}`;

/** Canonical watch URL (used for the "open on YouTube" affordance). */
export const watchUrl = (id: string): string => `https://www.youtube.com/watch?v=${id}`;
