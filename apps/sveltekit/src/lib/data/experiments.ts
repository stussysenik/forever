/**
 * The "experiments" umbrella — one list of the playgrounds that live under it.
 *
 * Same discipline as `likesCollections`: the /experiments index AND the home
 * page's #experiments section both render from this single array, so the parent
 * and its teaser can never drift. Add an entry here and it appears in both.
 *
 * `href` present → live and linkable. `href` omitted → a one-line placeholder
 * for something being built: it renders muted and unclickable, never a broken
 * link. Each `blurb` is the whole point of the experiment at a glance.
 */
export interface Experiment {
	label: string;
	href?: string;
	/** one-line descriptor shown beneath the label */
	blurb: string;
	/** derived for display; omit `href` to mark a thing as still being built */
	status?: 'live' | 'soon';
}

export const experiments: Experiment[] = [
	{ label: 'LABS', href: '/labs', blurb: 'sandboxed WebGPU & WASM sketches that run in the browser' },
	{ label: 'OS', href: '/os', blurb: 'the desktop metaphor as a webpage — draggable windows' },
	{ label: 'TERMINAL', href: '/terminal', blurb: 'a playable shell over the site’s own content' },
	{ label: 'SCRATCHPAD', href: '/scratchpad', blurb: 'a live notepad — word count, autosave, magic 8-ball' },
	{ label: 'MINOR', href: '/minor', blurb: 'small side quests: generative covers, fonts, POV displays' }
];
