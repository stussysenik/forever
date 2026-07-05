import { LitElement, html, css } from 'lit';

/**
 * `<x-card>` — surface container. Token-driven port of the `card` CVA map.
 *
 * Attribute API (booleans):
 *   raised      — adds resting shadow + hover lift
 *   interactive — pointer cursor + accent border on hover
 * Content via the default <slot> (light DOM → SSRs).
 */
export class Card extends LitElement {
	static properties = {
		raised: { type: Boolean, reflect: true },
		interactive: { type: Boolean, reflect: true },
	};

	declare raised: boolean;
	declare interactive: boolean;

	constructor() {
		super();
		this.raised = false;
		this.interactive = false;
	}

	static styles = css`
		:host {
			/* Block-level → definite inline size from the parent column, so
			   container-type works correctly here (unlike shrink-to-fit hosts).
			   Mobile-first: base padding below, roomier when the column is wide. */
			container-type: inline-size;
			display: block;
		}
		.card {
			background: var(--color-surface);
			border: var(--border-width) solid var(--border-color);
			border-radius: var(--radius-md);
			padding: var(--space-md);
			transition:
				box-shadow var(--duration-normal) var(--easing),
				border-color var(--duration-normal) var(--easing);
		}
		@container (min-width: 32rem) {
			.card { padding: var(--space-lg); }
		}
		.card.raised { box-shadow: var(--shadow-sm); }
		.card.raised:hover { box-shadow: var(--shadow-md); }
		.card.interactive { cursor: pointer; }
		.card.interactive:hover { border-color: var(--color-accent); }
	`;

	render() {
		const cls = ['card', this.raised ? 'raised' : '', this.interactive ? 'interactive' : '']
			.filter(Boolean)
			.join(' ');
		return html`<div class="${cls}"><slot></slot></div>`;
	}
}

declare global {
	interface HTMLElementTagNameMap {
		'x-card': Card;
	}
}

if (typeof customElements !== 'undefined' && !customElements.get('x-card')) {
	customElements.define('x-card', Card);
}
