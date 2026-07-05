/**
 * The "likes" umbrella — one list of the collections that live under it.
 *
 * /likes is a hub: a live Are.na board PLUS these curated collections. Both
 * the /likes route and the home page's #likes section render from this single
 * array, so the parent and its preview can never drift apart. Add a collection
 * here and it appears in both places, linking to its own route.
 */
export interface LikesCollection {
	label: string;
	href: string;
	/** one-line descriptor shown beneath the label */
	blurb: string;
}

export const likesCollections: LikesCollection[] = [
	{ label: 'MOVIES', href: '/movies', blurb: 'a letterboxd shelf' },
	{ label: 'BOOKS', href: '/books', blurb: 'the working library' },
	{ label: 'PHOTOS', href: '/likes/photos', blurb: 'a visual log' },
	{ label: 'VIDEOS', href: '/likes/videos', blurb: 'films & clips' },
	{ label: 'FRIENDLY-REMINDER', href: '/friendly-reminder', blurb: 'the are.na board, embedded' },
	{ label: 'ARE.NA', href: '/are.na', blurb: 'the full board ↗' }
];
