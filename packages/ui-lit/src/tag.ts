import { LitElement, html, css } from 'lit';

/**
 * `<x-tag>` — small technical label. Token-driven port of the `techLabel` CVA map.
 *
 * Attribute API:
 *   accent (boolean) — accent-subtle background + accent ink/border
 * Content via the default <slot>; an optional `icon` slot sits before the label.
 */
export class Tag extends LitElement {
	static properties = {
		accent: { type: Boolean, reflect: true },
	};

	declare accent: boolean;

	constructor() {
		super();
		this.accent = false;
	}

	static styles = css`
		:host { display: inline-flex; }
		.tag {
			display: inline-flex;
			align-items: center;
			gap: var(--space-xs);
			padding: var(--space-2xs) var(--space-xs);
			font-family: var(--font-mono);
			font-size: var(--font-size-2xs);
			font-weight: var(--font-weight-medium);
			text-transform: uppercase;
			letter-spacing: var(--letter-spacing-wider);
			line-height: 1;
			color: var(--color-text-muted);
			background: var(--color-bg-alt);
			border: var(--border-width) solid var(--border-color);
			border-radius: var(--radius-sm);
		}
		.tag.accent {
			background: var(--color-accent-subtle);
			border-color: var(--color-accent);
			color: var(--color-accent);
		}
	`;

	render() {
		return html`
			<span class="tag ${this.accent ? 'accent' : ''}">
				<slot name="icon"></slot>
				<slot></slot>
			</span>
		`;
	}
}

declare global {
	interface HTMLElementTagNameMap {
		'x-tag': Tag;
	}
}

if (typeof customElements !== 'undefined' && !customElements.get('x-tag')) {
	customElements.define('x-tag', Tag);
}
