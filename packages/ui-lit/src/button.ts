import { LitElement, html, css } from 'lit';

/**
 * `<x-button>` — portable button primitive.
 *
 * Attribute API (strings/enums/booleans only — they cross the boundary):
 *   variant = "solid" | "outline" | "ghost" | "subtle"   (default "solid")
 *   size    = "sm" | "md"                                  (default "md")
 *   disabled (boolean attribute)
 *   type    = "button" | "submit" | "reset"               (default "button")
 *
 * Content via the default <slot> (light DOM → SSRs into the initial HTML).
 * All visual values resolve from @forever/tokens custom properties, so the
 * button paints correctly in any host that supplies the token layer.
 */
export class Button extends LitElement {
	static properties = {
		variant: { type: String, reflect: true },
		size: { type: String, reflect: true },
		disabled: { type: Boolean, reflect: true },
		type: { type: String },
	};

	declare variant: 'solid' | 'outline' | 'ghost' | 'subtle';
	declare size: 'sm' | 'md';
	declare disabled: boolean;
	declare type: 'button' | 'submit' | 'reset';

	constructor() {
		super();
		this.variant = 'solid';
		this.size = 'md';
		this.disabled = false;
		this.type = 'button';
	}

	static styles = css`
		:host {
			/* Shrink-to-fit host: do NOT set container-type here — inline-size
			   containment would compute the host's width as if it had no content
			   and collapse it to 0. Buttons size to their content; responsive
			   adjustments are mobile-first viewport media queries below. */
			display: inline-flex;
		}
		button {
			display: inline-flex;
			align-items: center;
			justify-content: center;
			gap: var(--space-xs);
			font-family: var(--font-mono);
			font-size: var(--font-size-xs);
			font-weight: var(--font-weight-medium);
			letter-spacing: var(--letter-spacing-wide);
			line-height: 1;
			border-radius: var(--radius-sm);
			border: var(--border-width) solid transparent;
			cursor: pointer;
			transition:
				background-color var(--duration-fast) var(--easing),
				border-color var(--duration-fast) var(--easing),
				color var(--duration-fast) var(--easing);
		}
		/* sizes — mobile-first; roomier hit area from the sm breakpoint up */
		button.sm { padding: var(--space-2xs) var(--space-sm); }
		button.md { padding: var(--space-xs) var(--space-md); }
		@media (min-width: 640px) {
			button.md { padding: var(--space-sm) var(--space-lg); }
		}
		/* variants */
		button.solid {
			background: var(--color-accent);
			color: var(--color-highlight-ink-inverse);
		}
		button.solid:hover { background: var(--color-accent-hover); }
		button.outline {
			background: transparent;
			border-color: var(--border-color-strong);
			color: var(--color-text);
		}
		button.outline:hover { border-color: var(--color-accent); color: var(--color-accent); }
		button.ghost {
			background: transparent;
			color: var(--color-text-muted);
		}
		button.ghost:hover { color: var(--color-text); }
		button.subtle {
			background: var(--color-accent-subtle);
			color: var(--color-accent);
		}
		button.subtle:hover { background: var(--color-accent-subtle); color: var(--color-accent-hover); }
		button:disabled {
			opacity: 0.45;
			cursor: not-allowed;
		}
	`;

	render() {
		return html`
			<button
				class="${this.variant} ${this.size}"
				type=${this.type}
				?disabled=${this.disabled}
			>
				<slot></slot>
			</button>
		`;
	}
}

declare global {
	interface HTMLElementTagNameMap {
		'x-button': Button;
	}
}

if (typeof customElements !== 'undefined' && !customElements.get('x-button')) {
	customElements.define('x-button', Button);
}
