import { cva, type VariantProps } from 'class-variance-authority';

// ---- HEADINGS ----
// Two modes: "page" for content pages (large), "section" for list/index pages (small label)

export const heading = cva('', {
	variants: {
		level: {
			hero: 'font-sans text-display font-600 tracking-tighter leading-tight text-text',
			page: 'font-sans text-2xl font-600 tracking-tight text-text',
			section: 'font-sans text-xs font-600 tracking-widest text-text',
		},
	},
	defaultVariants: {
		level: 'page',
	},
});

export type HeadingVariants = VariantProps<typeof heading>;

// ---- BODY TEXT ----
// Unified prose body with size and family variants

export const text = cva('', {
	variants: {
		size: {
			'3xs': 'text-3xs',
			'2xs': 'text-2xs',
			xs: 'text-xs',
			sm: 'text-sm',
			base: 'text-base',
			lg: 'text-lg',
			xl: 'text-xl',
			'2xl': 'text-2xl',
		},
		weight: {
			light: 'font-300',
			normal: 'font-400',
			medium: 'font-500',
			semibold: 'font-600',
			bold: 'font-700',
		},
		family: {
			sans: 'font-sans',
			mono: 'font-mono',
			serif: 'font-serif',
		},
		leading: {
			tight: 'leading-tight',
			snug: 'leading-snug',
			normal: 'leading-normal',
			relaxed: 'leading-relaxed',
		},
		color: {
			text: 'text-text',
			secondary: 'text-text-secondary',
			muted: 'text-text-muted',
			subtle: 'text-text-subtle',
			accent: 'text-accent',
			success: 'text-success',
			danger: 'text-danger',
		},
	},
	defaultVariants: {
		size: 'sm',
		weight: 'normal',
		family: 'sans',
		leading: 'relaxed',
		color: 'text',
	},
});

export type TextVariants = VariantProps<typeof text>;

// ---- LABEL / META ----
// Mono-space metadata: dates, counts, tags, terminal-style labels

export const label = cva('font-mono', {
	variants: {
		size: {
			'2xs': 'text-2xs',
			xs: 'text-xs',
			sm: 'text-sm',
		},
		weight: {
			normal: 'font-400',
			medium: 'font-500',
			semibold: 'font-600',
		},
		color: {
			subtle: 'text-text-subtle',
			muted: 'text-text-muted',
			secondary: 'text-text-secondary',
			text: 'text-text',
			accent: 'text-accent',
		},
		upper: {
			true: 'uppercase tracking-wider',
			false: '',
		},
	},
	defaultVariants: {
		size: 'xs',
		weight: 'normal',
		color: 'subtle',
		upper: false,
	},
});

export type LabelVariants = VariantProps<typeof label>;

// ---- LINK ----
// Re-exported for convenience — primary definition lives in variants.ts

export { link, easing, badge, card, techLabel } from './variants';
export type { EasingVariants } from './variants';
