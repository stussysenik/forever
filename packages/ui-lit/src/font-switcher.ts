import { LitElement, html, css, nothing } from 'lit';
import { fontMachine, type Font } from '@forever/core';
import { MachineController } from './machine-controller.js';

/**
 * `<x-font-switcher>` — portable typeface switcher.
 *
 * Port of `FontSwitcher.svelte`. Like `<x-theme-switcher>`, it drives the real
 * `fontMachine` through {@link MachineController} (no `@xstate/svelte`), so the
 * active option reads straight off the reactive snapshot — the source had to
 * mirror `data-font` into `$state` because the `@xstate/svelte` snapshot wasn't
 * reactive; here `snapshot.context.font` IS the source of truth.
 *
 * Three options on purpose (Inter / Mono / Crimson) — matches the source exactly
 * even though `@forever/tokens` defines five `data-font` faces; this is a port,
 * not a redesign.
 *
 * Decorator-free (keeps transpilation trivial across the workspace boundary).
 */
export class FontSwitcher extends LitElement {
	static properties = {
		// internal-only reactive state (no attribute) — drives the dropdown.
		_open: { state: true },
	};

	declare private _open: boolean;

	private readonly font = new MachineController(this, fontMachine);

	constructor() {
		super();
		this._open = false;
	}

	private get current(): Font {
		return this.font.snapshot?.context.font ?? 'inter';
	}

	private readonly setFont = (f: Font): void => {
		this.font.send({ type: 'SET_FONT', font: f });
		this._open = false;
	};

	private readonly toggle = (): void => {
		this._open = !this._open;
	};

	private readonly close = (): void => {
		this._open = false;
	};

	static styles = css`
		:host {
			/* Shrink-to-fit trigger: no container-type (would collapse width to 0).
			   position:relative anchors the absolutely-positioned dropdown. */
			position: relative;
			display: inline-flex;
		}
		.switcher-btn {
			background: transparent;
			border: none;
			cursor: pointer;
			font-family: var(--font-mono);
			font-size: var(--font-size-2xs);
			font-weight: 500;
			color: var(--color-text-subtle);
			padding: 0 2px;
			transition: color 100ms linear;
		}
		.switcher-btn:hover {
			color: var(--color-text);
		}
		/* Click-catcher; replaces the source's \`fixed inset-0 z-10\` overlay div. */
		.scrim {
			position: fixed;
			inset: 0;
			z-index: 10;
		}
		.switcher-drop {
			position: absolute;
			bottom: calc(100% + 4px);
			right: 0;
			z-index: 110;
			min-width: 124px;
			display: flex;
			flex-direction: column;
			gap: 1px;
			padding: var(--space-2xs);
			background: var(--color-bg);
			border: 1px solid var(--border-color);
			border-radius: var(--radius-sm);
			box-shadow: var(--shadow-md);
		}
		.switcher-item {
			display: flex;
			align-items: baseline;
			justify-content: space-between;
			gap: var(--space-sm);
			width: 100%;
			text-align: left;
			background: transparent;
			border: none;
			padding: var(--space-xs) var(--space-sm);
			border-radius: var(--radius-xs);
			font-size: var(--font-size-2xs);
			color: var(--color-text-muted);
			cursor: pointer;
			transition:
				color var(--duration-fast) var(--easing),
				background-color var(--duration-fast) var(--easing);
		}
		.switcher-item:hover {
			background: var(--color-bg-alt);
		}
		.switcher-item.active {
			color: var(--color-text);
			font-weight: 600;
		}
		/* Preview each option in its own typeface. */
		.face-inter {
			font-family: 'Inter', sans-serif;
		}
		.face-mono {
			font-family: var(--font-mono);
		}
		.face-crimson {
			font-family: 'Crimson Pro', Georgia, serif;
		}
		.switcher-tag {
			font-family: var(--font-mono);
			font-size: var(--font-size-3xs);
			letter-spacing: var(--letter-spacing-wide);
			color: var(--color-text-subtle);
			text-transform: uppercase;
		}
	`;

	render() {
		const current = this.current;
		return html`
			<button class="switcher-btn" @click=${this.toggle} aria-label="Switch font">
				Aa
			</button>
			${this._open
				? html`
						<div class="scrim" role="presentation" @click=${this.close}></div>
						<div class="switcher-drop" role="menu">
							<button
								class="switcher-item face-inter ${current === 'inter' ? 'active' : ''}"
								role="menuitem"
								@click=${() => this.setFont('inter')}
							>
								<span>Inter</span><span class="switcher-tag">Sans</span>
							</button>
							<button
								class="switcher-item face-mono ${current === 'jetbrains' ? 'active' : ''}"
								role="menuitem"
								@click=${() => this.setFont('jetbrains')}
							>
								<span>Mono</span><span class="switcher-tag">Code</span>
							</button>
							<button
								class="switcher-item face-crimson ${current === 'crimson' ? 'active' : ''}"
								role="menuitem"
								@click=${() => this.setFont('crimson')}
							>
								<span>Crimson</span><span class="switcher-tag">Serif</span>
							</button>
						</div>
					`
				: nothing}
		`;
	}
}

declare global {
	interface HTMLElementTagNameMap {
		'x-font-switcher': FontSwitcher;
	}
}

if (typeof customElements !== 'undefined' && !customElements.get('x-font-switcher')) {
	customElements.define('x-font-switcher', FontSwitcher);
}
