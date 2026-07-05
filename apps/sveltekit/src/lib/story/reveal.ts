import { motionEnabled } from '$lib/utils/motion';

/**
 * Svelte action: add `.in-view` the first time an element scrolls into view.
 * The CSS does the animating (opacity + translate); this only flips the class.
 *
 * Actions run client-side only, so SSR always renders the pre-reveal markup and
 * the content is present for crawlers/no-JS. When motion is disabled (the site
 * ?fx toggle or prefers-reduced-motion, both honoured by motionEnabled), we
 * reveal immediately — no transition, full legibility.
 */
export function reveal(node: HTMLElement) {
	if (typeof IntersectionObserver === 'undefined' || !motionEnabled()) {
		node.classList.add('in-view');
		return;
	}

	const io = new IntersectionObserver(
		(entries) => {
			for (const entry of entries) {
				if (entry.isIntersecting) {
					node.classList.add('in-view');
					io.unobserve(node);
				}
			}
		},
		{ threshold: 0.15, rootMargin: '0px 0px -10% 0px' }
	);

	io.observe(node);
	return {
		destroy() {
			io.disconnect();
		}
	};
}
