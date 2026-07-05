/**
 * The photo log — one list of frames, the single source for both the
 * /likes/photos page and the home feed's PHOTOS teaser, so they can't drift.
 *
 * Files live in static/photos/ and are referenced with their EXACT filename
 * casing: Vercel's filesystem is case-sensitive, so `.JPG` ≠ `.jpg`.
 */
export interface Photo {
	src: string;
	alt: string;
}

export const photos: Photo[] = [
	{ src: '/photos/R0002374.JPG', alt: 'Frame R0002374' },
	{ src: '/photos/R0002765.JPG', alt: 'Frame R0002765' },
	{ src: '/photos/R0004821.JPG', alt: 'Frame R0004821' },
	{ src: '/photos/R0008923.jpg', alt: 'Frame R0008923' },
	{ src: '/photos/R0015461.JPG', alt: 'Frame R0015461' },
	{ src: '/photos/R0016986.JPG', alt: 'Frame R0016986' }
];
