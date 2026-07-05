import { cva } from 'class-variance-authority';

export const easing = cva('transition-all', {
	variants: {
		curve: {
			default:        '[transition-timing-function:cubic-bezier(0.25,0.1,0.25,1)]',
			'compute-in':  '[transition-timing-function:cubic-bezier(0.4,0,1,1)]',
			'compute-out': '[transition-timing-function:cubic-bezier(0,0,0.2,1)]',
			organic:       '[transition-timing-function:cubic-bezier(0.25,0.46,0.45,0.94)]',
			spring:        '[transition-timing-function:cubic-bezier(0.34,1.56,0.64,1)]',
			glitch:        '[transition-timing-function:cubic-bezier(0.7,0,0.3,1)]',
			'snap-back':   '[transition-timing-function:cubic-bezier(0.68,-0.55,0.265,1.55)]',
		},
		duration: {
			instant: 'duration-50',
			fast:    'duration-120',
			normal:  'duration-220',
			slow:    'duration-400',
			slower:  'duration-600',
		},
	},
	defaultVariants: { curve: 'default', duration: 'normal' },
});

export type EasingVariants = typeof easing;

export const badge = cva('inline-flex items-center justify-center font-mono text-2xs font-600 uppercase tracking-wide rounded-sm', {
	variants: {
		variant: {
			default: 'bg-surface border border-color text-text-secondary',
			design: 'bg-[hsl(330,70%,95%)] border-[var(--color-design)] text-[var(--color-design)]',
			technology: 'bg-[hsl(210,80%,95%)] border-[var(--color-technology)] text-[var(--color-technology)]',
			art: 'bg-[hsl(45,90%,92%)] border-[var(--color-art)] text-[hsl(35,80%,35%)]',
			film: 'bg-[hsl(280,50%,95%)] border-[var(--color-film)] text-[var(--color-film)]',
		}
	},
	defaultVariants: {
		variant: 'default'
	}
});

export const card = cva('bg-surface border border-color rounded-md transition-all', {
	variants: {
		raised: {
			true: 'shadow-sm hover:shadow-md',
			false: ''
		},
		interactive: {
			true: 'cursor-pointer hover:border-accent',
			false: ''
		}
	},
	defaultVariants: {
		raised: false,
		interactive: false
	}
});

export const techLabel = cva('inline-flex items-center gap-xs font-mono text-2xs font-medium uppercase tracking-wider text-text-muted px-xs py-2xs bg-bg-alt border border-color rounded-sm', {
	variants: {
		accent: {
			true: 'bg-accent-subtle border-accent text-accent',
			false: ''
		}
	},
	defaultVariants: {
		accent: false
	}
});

export const link = cva('transition-colors duration-fast', {
	variants: {
		variant: {
			default: 'text-accent hover:text-accent-hover',
			subtle: 'text-text-muted border-b border-transparent hover:text-text hover:border-text-muted',
			underline: 'underline underline-offset-3 decoration-accent decoration-2',
			muted: 'text-text-subtle hover:text-accent',
		}
	},
	defaultVariants: {
		variant: 'default'
	}
});
