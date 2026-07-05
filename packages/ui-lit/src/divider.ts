import { LitElement, html, css } from 'lit';

/**
 * `<x-divider>` — hairline rule. Token-driven; no source CVA (divider was inline
 * border utilities in the app), authored once here as a portable primitive.
 *
 * Attribute API:
 *   orientation = "horizontal" | "vertical"   (default "horizontal")
 * A vertical divider stretches to its container's height; a horizontal one to
 * its width.
 */
export class Divider extends LitElement {
	static properties = {
		orientation: { type: String, reflect: true },
	};

	declare orientation: 'horizontal' | 'vertical';

	constructor() {
		super();
		this.orientation = 'horizontal';
	}

	static styles = css`
		:host {
			display: block;
			background: var(--border-color);
		}
		:host([orientation='horizontal']) {
			width: 100%;
			height: var(--border-width);
		}
		:host([orientation='vertical']) {
			display: inline-block;
			width: var(--border-width);
			height: 100%;
			min-height: 1em;
		}
	`;

	render() {
		// role=separator with the matching aria-orientation for a11y
		this.setAttribute('role', 'separator');
		this.setAttribute('aria-orientation', this.orientation);
		return html``;
	}
}

declare global {
	interface HTMLElementTagNameMap {
		'x-divider': Divider;
	}
}

if (typeof customElements !== 'undefined' && !customElements.get('x-divider')) {
	customElements.define('x-divider', Divider);
}
