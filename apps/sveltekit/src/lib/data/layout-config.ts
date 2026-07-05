/**
 * Layout Configuration
 *
 * Centralized configuration for layout features and maintenance mode
 */

export const layoutConfig = {
        /**
         * Toggle WIP banner visibility
         * Set to false to hide the maintenance banner
         */
        showWipBanner: false,

        /**
         * WIP banner position
         * 'top' - Fixed at top of page, first element
         * 'sticky' - Sticks to top on scroll
         * 'hidden' - Not rendered
         */
        wipBannerPosition: 'top' as 'top' | 'sticky' | 'hidden',

        /**
         * WIP banner message
         */
        wipBannerMessage: 'WIP — WEBSITE IS UNDER MAINTENANCE',

        /**
         * Show the /gifts link in the main nav.
         * Hidden by default — the route still resolves by direct URL.
         */
        showGifts: false,

	/**
	 * Show the /talks link in the main nav.
	 * Hidden until there are talks to list — the route still resolves by URL.
	 */
	showTalks: false,

        /**
         * EXPERIMENTAL — temporary, remove after experiment.
         * Default for the stepped GSAP motion layer. Can be overridden at
         * runtime with ?fx=1 / ?fx=0 (persisted to localStorage).
         * prefers-reduced-motion always forces motion off regardless of this.
         * All motion behaviour lives in src/lib/utils/motion.ts so the whole
         * feature can be deleted in one pass once the experiment concludes.
         */
        motionFx: true,
};

/**
 * Mobile design tokens (used in CSS as fallback)
 */
export const mobileDesignTokens = {
        heroNameMinSize: 40, // px - minimum hero name size on mobile
        sectionPaddingMobile: 24, // px
        contentMaxWidthMobile: '100%',
        validSpacings: [16, 24, 32, 48, 64, 96, 128, 192], // px - grid-aligned spacings
};
