/**
 * Feature flags & social handles — one switchboard for optional designs.
 *
 * Toggle a flag here and every surface that reads it flips in lockstep, so
 * we can ship a design dark, A/B two layouts, or retire an experiment without
 * hunting through routes. Mirrors the documented-toggle style of
 * `src/lib/data/layout-config.ts`.
 */
export const features = {
	/** Enable the /story route. When false the route 404s and the home teaser hides. */
	story: true,

	/** Show the story teaser section on the home page. */
	storyOnHome: false,

	/**
	 * Story presentation. 'scroll' = full-bleed reveal-on-scroll narrative;
	 * 'carousel' is reserved for a future horizontal variant — the content
	 * registry is layout-agnostic, so switching this never touches the data.
	 */
	storyLayout: 'scroll' as 'scroll' | 'carousel'
};

/** Letterboxd handle surfaced on /movies. Lives here so it's edited in one place. */
export const LETTERBOXD_USERNAME = 'senik456';
export const LETTERBOXD_URL = `https://letterboxd.com/${LETTERBOXD_USERNAME}/`;
