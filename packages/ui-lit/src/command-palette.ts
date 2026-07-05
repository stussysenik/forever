import { LitElement, html, css, nothing } from 'lit';

export interface PaletteItem {
	id: string;
	label: string;
	detail: string;
	href?: string;
	refs?: string[];
}

/**
 * `<x-command-palette>` — portable Cmd+K page navigator.
 *
 * Port of `CommandPalette.svelte`. The page list is *app data*, so it is supplied
 * via the `.items` property (the source hard-coded it; a portable primitive must
 * not). Navigation is decoupled from SvelteKit: activating an item dispatches a
 * cancelable `x-navigate` CustomEvent ({ detail: { href } }). A host that wants
 * client-side routing (the Svelte wrapper) calls `preventDefault()` and routes
 * itself; if nobody does, the element falls back to `location.assign(href)` so
 * raw hosts (eleventy/astro) still navigate.
 *
 * Opens on Cmd+K / Cmd+P, "/" (when not typing), or a window `open-command-palette`
 * event — same triggers as the source. Decorator-free.
 */
export class CommandPalette extends LitElement {
	static properties = {
		items: { attribute: false },
		_open: { state: true },
		_query: { state: true },
		_selectedIndex: { state: true },
	};

	declare items: PaletteItem[];
	declare private _open: boolean;
	declare private _query: string;
	declare private _selectedIndex: number;

	constructor() {
		super();
		this.items = [];
		this._open = false;
		this._query = '';
		this._selectedIndex = 0;
	}

	/** Items after applying the current query (mirrors the source `$derived`). */
	private get filtered(): PaletteItem[] {
		const q = this._query.toLowerCase();
		if (!q) return this.items;
		return this.items.filter(
			(p) =>
				p.label.toLowerCase().includes(q) ||
				p.detail.toLowerCase().includes(q) ||
				p.id.toLowerCase().includes(q) ||
				(p.refs || []).some((r) => r.toLowerCase().includes(q))
		);
	}

	private open(): void {
		this._open = true;
		this._query = '';
		this._selectedIndex = 0;
		// Focus the input once it has rendered (source used rAF in an $effect).
		void this.updateComplete.then(() =>
			requestAnimationFrame(() => {
				const input = this.renderRoot.querySelector<HTMLInputElement>('.palette-input');
				input?.focus();
			})
		);
	}

	private close(): void {
		this._open = false;
		this._query = '';
	}

	private activate(item?: PaletteItem): void {
		if (!item?.href) return;
		this.close();
		const href = item.href;
		const event = new CustomEvent('x-navigate', {
			detail: { href },
			bubbles: true,
			composed: true,
			cancelable: true,
		});
		const proceed = this.dispatchEvent(event);
		// No host intercepted it → navigate the platform way (portable default).
		if (proceed && typeof window !== 'undefined') {
			window.location.assign(href);
		}
	}

	private readonly onKeydown = (e: KeyboardEvent): void => {
		if (e.metaKey && (e.key === 'k' || e.key === 'p')) {
			e.preventDefault();
			this._open ? this.close() : this.open();
			return;
		}
		if (e.key === '/' && !this._open) {
			const el = e.target as HTMLElement | null;
			const typing =
				el?.tagName === 'INPUT' || el?.tagName === 'TEXTAREA' || el?.isContentEditable;
			if (!typing) {
				e.preventDefault();
				this.open();
			}
			return;
		}
		if (!this._open) return;
		if (e.key === 'Escape') {
			this.close();
		} else if (e.key === 'ArrowDown') {
			e.preventDefault();
			this._selectedIndex = Math.min(this._selectedIndex + 1, this.filtered.length - 1);
		} else if (e.key === 'ArrowUp') {
			e.preventDefault();
			this._selectedIndex = Math.max(this._selectedIndex - 1, 0);
		} else if (e.key === 'Enter') {
			e.preventDefault();
			this.activate(this.filtered[this._selectedIndex]);
		}
	};

	private readonly onOpenRequest = (): void => {
		if (!this._open) this.open();
	};

	connectedCallback(): void {
		super.connectedCallback();
		if (typeof window !== 'undefined') {
			window.addEventListener('keydown', this.onKeydown);
			window.addEventListener('open-command-palette', this.onOpenRequest);
		}
	}

	disconnectedCallback(): void {
		super.disconnectedCallback();
		if (typeof window !== 'undefined') {
			window.removeEventListener('keydown', this.onKeydown);
			window.removeEventListener('open-command-palette', this.onOpenRequest);
		}
	}

	private readonly onInput = (e: Event): void => {
		this._query = (e.target as HTMLInputElement).value;
		this._selectedIndex = 0;
	};

	static styles = css`
		.palette-overlay {
			position: fixed;
			inset: 0;
			z-index: 2000;
			background: hsl(0 0% 0% / 0.25);
			backdrop-filter: blur(2px);
			-webkit-backdrop-filter: blur(2px);
		}
		.palette {
			position: fixed;
			top: 20%;
			left: 50%;
			transform: translateX(-50%);
			z-index: 2001;
			width: 100%;
			max-width: 520px;
			overflow: hidden;
			background: var(--color-bg);
			border: 1px solid var(--border-color);
			border-radius: var(--radius-md);
			box-shadow: var(--shadow-lg);
		}
		.palette-header {
			display: flex;
			align-items: center;
			gap: var(--space-sm);
			padding: var(--space-sm) var(--space-md);
			border-bottom: 1px solid var(--border-color-subtle);
		}
		.palette-input {
			flex: 1;
			background: transparent;
			border: none;
			outline: none;
			font-family: var(--font-mono);
			font-size: var(--font-size-sm);
			color: var(--color-text);
			padding: var(--space-xs) 0;
		}
		.palette-input::placeholder {
			color: var(--color-text-subtle);
		}
		.palette-hint {
			font-family: var(--font-mono);
			font-size: var(--font-size-2xs);
			color: var(--color-text-subtle);
			background: var(--color-bg-alt);
			padding: var(--space-2xs) var(--space-xs);
			border-radius: var(--radius-xs);
			border: 1px solid var(--border-color-subtle);
		}
		.palette-list {
			list-style: none;
			margin: 0;
			max-height: 320px;
			overflow-y: auto;
			padding: var(--space-xs);
		}
		.palette-item {
			display: flex;
			align-items: center;
			justify-content: space-between;
			gap: var(--space-md);
			width: 100%;
			text-align: left;
			background: transparent;
			border: none;
			padding: var(--space-sm) var(--space-md);
			border-radius: var(--radius-sm);
			cursor: pointer;
			transition: background var(--duration-fast) var(--easing);
		}
		.palette-item:hover,
		.palette-item.selected {
			background: var(--color-bg-alt);
		}
		.palette-item-left {
			display: flex;
			flex-direction: column;
			gap: var(--space-2xs);
			min-width: 0;
		}
		.palette-item-label {
			font-family: var(--font-sans);
			font-size: var(--font-size-sm);
			font-weight: 500;
			color: var(--color-text);
		}
		.palette-item-detail {
			font-family: var(--font-mono);
			font-size: var(--font-size-2xs);
			color: var(--color-text-muted);
			white-space: nowrap;
			overflow: hidden;
			text-overflow: ellipsis;
		}
		.palette-item-refs {
			display: none;
			gap: var(--space-xs);
			flex-shrink: 0;
		}
		.palette-ref {
			font-family: var(--font-mono);
			font-size: var(--font-size-2xs);
			color: var(--color-text-subtle);
		}
		.palette-empty {
			padding: var(--space-lg) var(--space-md);
			font-family: var(--font-mono);
			font-size: var(--font-size-xs);
			color: var(--color-text-muted);
			text-align: center;
		}
		/* A modal palette responds to the VIEWPORT, not a container — media query is
		   the correct primitive here (it is fixed-positioned over the page). */
		@media (min-width: 640px) {
			.palette {
				top: 25%;
			}
			.palette-item-refs {
				display: flex;
			}
		}
	`;

	render() {
		if (!this._open) return nothing;
		const items = this.filtered;
		return html`
			<div class="palette-overlay" role="presentation" @click=${() => this.close()}></div>
			<div class="palette" role="dialog" aria-label="Command palette">
				<div class="palette-header">
					<input
						type="text"
						class="palette-input"
						placeholder="Jump to page..."
						.value=${this._query}
						@input=${this.onInput}
					/>
					<span class="palette-hint">Cmd+K</span>
				</div>
				${items.length > 0
					? html`
							<ul class="palette-list">
								${items.map(
									(item, i) => html`
										<li>
											<button
												class="palette-item ${i === this._selectedIndex ? 'selected' : ''}"
												@click=${() => this.activate(item)}
											>
												<div class="palette-item-left">
													<span class="palette-item-label">${item.label}</span>
													<span class="palette-item-detail">${item.detail}</span>
												</div>
												${item.refs
													? html`<div class="palette-item-refs">
															${item.refs.map((ref) => html`<span class="palette-ref">→ ${ref}</span>`)}
														</div>`
													: nothing}
											</button>
										</li>
									`
								)}
							</ul>
						`
					: html`<div class="palette-empty">No pages match "${this._query}"</div>`}
			</div>
		`;
	}
}

declare global {
	interface HTMLElementTagNameMap {
		'x-command-palette': CommandPalette;
	}
}

if (typeof customElements !== 'undefined' && !customElements.get('x-command-palette')) {
	customElements.define('x-command-palette', CommandPalette);
}
