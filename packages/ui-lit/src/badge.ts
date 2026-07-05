import { LitElement, html, css } from 'lit';

/**
 * `<x-badge>` — category/status chip. Token-driven port of the `badge` CVA map
 * in @forever/core (`src/lib/styles/variants.ts` originally). The source emitted
 * UnoCSS utility strings; here the same variants are SEMANTIC classes in
 * `static styles`, because utility strings do not resolve inside a shadow root.
 *
 * Attribute API:
 *   variant = "default" | "design" | "technology" | "art" | "film"
 * Content via the default <slot>.
 */
export class Badge extends LitElement {
	static properties = {
		variant: { type: String, reflect: true },
	};

	declare variant: 'default' | 'design' | 'technology' | 'art' | 'film';

	constructor() {
		super();
		this.variant = 'default';
	}

	static styles = css`
		:host { display: inline-flex; }
		.badge {
			display: inline-flex;
			align-items: center;
			justify-content: center;
			padding: var(--space-3xs) var(--space-xs);
			font-family: var(--font-mono);
			font-size: var(--font-size-2xs);
			font-weight: var(--font-weight-semibold);
			text-transform: uppercase;
			letter-spacing: var(--letter-spacing-wide);
			line-height: 1.4;
			border: var(--border-width) solid var(--border-color);
			border-radius: var(--radius-sm);
		}
		/* default */
		.badge.default {
			background: var(--color-surface);
			border-color: var(--border-color);
			color: var(--color-text-secondary);
		}
		/* category variants — fixed light tints + token-driven ink/border */
		.badge.design {
			background: hsl(330, 70%, 95%);
			border-color: var(--color-design);
			color: var(--color-design);
		}
		.badge.technology {
			background: hsl(210, 80%, 95%);
			border-color: var(--color-technology);
			color: var(--color-technology);
		}
		.badge.art {
			background: hsl(45, 90%, 92%);
			border-color: var(--color-art);
			color: hsl(35, 80%, 35%);
		}
		.badge.film {
			background: hsl(280, 50%, 95%);
			border-color: var(--color-film);
			color: var(--color-film);
		}
	`;

	render() {
		return html`<span class="badge ${this.variant}"><slot></slot></span>`;
	}
}

declare global {
	interface HTMLElementTagNameMap {
		'x-badge': Badge;
	}
}

if (typeof customElements !== 'undefined' && !customElements.get('x-badge')) {
	customElements.define('x-badge', Badge);
}
