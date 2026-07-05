/**
 * ┌──────────────────────────────────────────────────────────────────────┐
 * │ EXPERIMENTAL — temporary, remove after experiment.                     │
 * │                                                                        │
 * │ A small, self-contained GSAP motion layer using ONE consistent         │
 * │ stepped ("staircase") easing, so every animation shares the same       │
 * │ digital/terminal motion language.                                      │
 * │                                                                        │
 * │ Removal (one pass): delete this file, delete `motionFx` from           │
 * │ layout-config.ts, and delete the thin call-sites in +layout.svelte     │
 * │ and TableOfContents.svelte.                                            │
 * └──────────────────────────────────────────────────────────────────────┘
 */
import { gsap } from 'gsap';
import { browser } from '$app/environment';
import { layoutConfig } from '$lib/data/layout-config';

/** Single stepped easing, reused by every animation below. */
export const STEP_EASE = 'steps(6)';

const FX_KEY = 'fx';

function prefersReducedMotion(): boolean {
	return browser && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Resolve whether the motion layer is active, in priority order:
 *   1. prefers-reduced-motion → always off (accessibility hard override)
 *   2. ?fx=1 / ?fx=0 in the URL → on/off, persisted to localStorage
 *   3. previously persisted localStorage value
 *   4. layoutConfig.motionFx default
 */
export function motionEnabled(): boolean {
	if (!browser) return false;
	if (prefersReducedMotion()) return false;

	const q = new URLSearchParams(window.location.search).get('fx');
	if (q === '1' || q === '0') {
		try {
			localStorage.setItem(FX_KEY, q);
		} catch {
			/* ignore storage failures (private mode, etc.) */
		}
		return q === '1';
	}

	try {
		const stored = localStorage.getItem(FX_KEY);
		if (stored === '1' || stored === '0') return stored === '1';
	} catch {
		/* ignore */
	}

	return layoutConfig.motionFx;
}

/**
 * External-link exit flicker — a brief stepped opacity tick on the clicked
 * link. Non-blocking: navigation (new tab or same tab) proceeds normally
 * while the flicker plays on the existing element.
 */
export function flickerLink(el: HTMLElement): void {
	if (!motionEnabled()) return;
	gsap.fromTo(
		el,
		{ opacity: 1 },
		{ opacity: 0.25, duration: 0.22, ease: STEP_EASE, yoyo: true, repeat: 1 }
	);
}

/**
 * TOC active-indicator snap — the active entry slides in with the shared
 * stepped ease, so in-page navigation reads as digital rather than smooth.
 */
export function snapIndicator(el: HTMLElement): void {
	if (!motionEnabled()) return;
	gsap.fromTo(
		el,
		{ x: -5, opacity: 0.4 },
		{ x: 0, opacity: 1, duration: 0.26, ease: STEP_EASE }
	);
}
