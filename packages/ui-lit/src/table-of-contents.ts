import { LitElement, html, css, nothing, type PropertyValues } from 'lit';

export interface TocSection {
	id: string;
	label: string;
	children?: TocSection[];
}

/**
 * `<x-table-of-contents>` — scroll-spy table of contents.
 *
 * Port of `TableOfContents.svelte`. Two responsive layouts share one list:
 *  - ≥1200px: a fixed translucent right rail (collapsible).
 *  - <1200px: a floating "CONTENTS" pill + popover.
 *
 * Scroll-spy uses `IntersectionObserver` against the host PAGE's section
 * elements (looked up by id via `document.getElementById`) — these live in the
 * host's light DOM, so the observer works identically across the shadow
 * boundary. The element renders only chrome into its shadow root.
 *
 * The source's experimental GSAP `snapIndicator` flourish is reimplemented with
 * the Web Animations API (`steps(6)`, matching `STEP_EASE`) so the design system
 * carries no GSAP dependency (design D4: simple motion → WAAPI). Honors
 * `prefers-reduced-motion`.
 *
 * `sections` is supplied via the `.sections` property (it is page data, like the
 * command palette's items). Decorator-free.
 */
export class TableOfContents extends LitElement {
	static properties = {
		sections: { attribute: false },
		_activeId: { state: true },
		_collapsed: { state: true },
		_open: { state: true },
		_scrolled: { state: true },
	};

	declare sections: TocSection[];
	declare private _activeId: string;
	declare private _collapsed: boolean;
	declare private _open: boolean;
	declare private _scrolled: boolean;

	private observer?: IntersectionObserver;
	private readonly visible = new Map<string, number>();

	constructor() {
		super();
		this.sections = [];
		this._activeId = '';
		this._collapsed = false;
		this._open = false;
		this._scrolled = false;
	}

	/** Parents + one level of nesting, flattened — every observable section. */
	private get flat(): TocSection[] {
		return this.sections.flatMap((s) => [s, ...(s.children ?? [])]);
	}

	private readonly onScroll = (): void => {
		this._scrolled = window.scrollY > 280;
	};

	private readonly onWindowKeydown = (e: KeyboardEvent): void => {
		if (e.key === 'Escape') this._open = false;
	};

	connectedCallback(): void {
		super.connectedCallback();
		if (typeof window === 'undefined') return;
		this.onScroll();
		window.addEventListener('scroll', this.onScroll, { passive: true });
		window.addEventListener('keydown', this.onWindowKeydown);
	}

	disconnectedCallback(): void {
		super.disconnectedCallback();
		this.observer?.disconnect();
		this.observer = undefined;
		if (typeof window !== 'undefined') {
			window.removeEventListener('scroll', this.onScroll);
			window.removeEventListener('keydown', this.onWindowKeydown);
		}
	}

	firstUpdated(): void {
		if (!this._activeId) this._activeId = this.flat[0]?.id ?? '';
		this.buildObserver();
	}

	updated(changed: PropertyValues): void {
		// Re-wire scroll-spy if the page changed its section list.
		if (changed.has('sections')) this.buildObserver();
		// Snap the active indicator when it moves (was the GSAP $effect).
		if (changed.has('_activeId')) this.snapIndicator();
	}

	private buildObserver(): void {
		if (typeof IntersectionObserver === 'undefined') return;
		this.observer?.disconnect();
		this.visible.clear();
		this.observer = new IntersectionObserver(
			(entries) => {
				for (const entry of entries) {
					if (entry.isIntersecting) {
						this.visible.set(entry.target.id, entry.boundingClientRect.top);
					} else {
						this.visible.delete(entry.target.id);
					}
				}
				if (this.visible.size > 0) {
					this._activeId = [...this.visible.entries()].sort(
						(a, b) => Math.abs(a[1]) - Math.abs(b[1])
					)[0][0];
				}
			},
			{ rootMargin: '-20% 0px -70% 0px', threshold: 0 }
		);
		for (const s of this.flat) {
			const el = document.getElementById(s.id);
			if (el) this.observer.observe(el);
		}
	}

	/** WAAPI replacement for the GSAP snap (x: -5→0, opacity: 0.4→1, steps(6)). */
	private snapIndicator(): void {
		if (typeof window === 'undefined') return;
		if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
		const el = this.renderRoot.querySelector<HTMLElement>(
			`.rail a[href="#${CSS.escape(this._activeId)}"]`
		);
		el?.animate(
			[
				{ transform: 'translateX(-5px)', opacity: 0.4 },
				{ transform: 'translateX(0)', opacity: 1 },
			],
			{ duration: 260, easing: 'steps(6)', fill: 'none' }
		);
	}

	private jump(e: MouseEvent, id: string): void {
		e.preventDefault();
		const el = document.getElementById(id);
		if (!el) return;
		el.scrollIntoView({ behavior: 'smooth', block: 'start' });
		history.replaceState(null, '', `#${id}`);
		this._activeId = id;
		this._open = false;
	}

	static styles = css`
		:host {
			/* The two regions are position:fixed; the host reserves no space.
			   Viewport-positioned chrome → media queries are the right primitive
			   (NOT container queries). */
			display: contents;
		}
		.toc-list,
		.toc-sublist {
			display: flex;
			flex-direction: column;
			gap: var(--space-2xs);
			margin: 0;
			padding: 0;
			list-style: none;
		}
		.toc-sublist {
			margin-top: var(--space-2xs);
		}
		.toc-link {
			display: block;
			font-family: var(--font-mono);
			line-height: var(--line-height-normal);
			text-decoration: none;
			border-left: 2px solid transparent;
			color: var(--color-text-subtle);
			transition: all 150ms var(--easing);
		}
		.toc-link:hover {
			color: var(--color-text-secondary);
		}
		.toc-link.active {
			color: var(--color-accent);
			border-left-color: var(--color-accent);
		}
		.toc-link.level-0 {
			font-size: var(--font-size-xs);
			padding-left: var(--space-sm);
		}
		.toc-link.level-1 {
			font-size: var(--font-size-2xs);
			padding-left: var(--space-md);
		}

		/* Shared surface for both rail and popover. */
		.surface {
			border: 1px solid var(--border-color);
			border-radius: var(--radius-sm);
			background: color-mix(in srgb, var(--color-surface) 92%, transparent);
			backdrop-filter: blur(12px);
			-webkit-backdrop-filter: blur(12px);
			box-shadow: var(--shadow-sm);
		}
		.toc-heading {
			font-family: var(--font-mono);
			font-size: var(--font-size-2xs);
			letter-spacing: var(--letter-spacing-wider);
			color: var(--color-text-subtle);
		}

		/* ---- Desktop right rail (≥1200px) ---- */
		.rail {
			display: none; /* shown at ≥1200px */
			position: fixed;
			right: var(--space-lg);
			top: 50%;
			transform: translateY(-50%);
			z-index: 30;
			flex-direction: column;
			gap: var(--space-xs);
			max-width: 14rem;
			padding: var(--space-sm) var(--space-md);
			transition: opacity 300ms var(--easing);
		}
		.rail.hidden-rail {
			opacity: 0;
			pointer-events: none;
		}
		.rail.shown {
			opacity: 0.7;
		}
		.rail.shown:hover {
			opacity: 1;
		}
		.rail-toggle {
			display: flex;
			align-items: center;
			justify-content: space-between;
			gap: var(--space-sm);
			width: 100%;
			background: transparent;
			border: none;
			padding: 0;
			cursor: pointer;
			color: var(--color-text-subtle);
		}
		.rail-toggle .chevron {
			flex-shrink: 0;
			transition: transform 200ms var(--easing);
		}
		.rail-toggle .chevron.collapsed {
			transform: rotate(-90deg);
		}
		.rail-body {
			overflow: hidden;
			max-height: 60vh;
			opacity: 1;
			transition: all 200ms var(--easing);
		}
		.rail-body.collapsed {
			max-height: 0;
			opacity: 0;
		}

		/* ---- Mobile floating pill (<1200px) ---- */
		.mobile {
			position: fixed;
			bottom: var(--space-3xl);
			right: var(--space-lg);
			z-index: 30;
			display: flex;
			flex-direction: column;
			align-items: flex-end;
			gap: var(--space-sm);
		}
		.popover {
			width: 12rem;
			max-height: 55vh;
			overflow-y: auto;
			padding: var(--space-sm) var(--space-md);
		}
		.popover .toc-heading {
			display: block;
			margin-bottom: var(--space-xs);
		}
		.pill {
			display: flex;
			align-items: center;
			gap: var(--space-xs);
			padding: var(--space-xs) var(--space-sm);
			border-radius: 9999px;
			border: 1px solid var(--border-color);
			background: color-mix(in srgb, var(--color-surface) 92%, transparent);
			backdrop-filter: blur(12px);
			-webkit-backdrop-filter: blur(12px);
			box-shadow: var(--shadow-sm);
			font-family: var(--font-mono);
			font-size: var(--font-size-2xs);
			letter-spacing: var(--letter-spacing-wider);
			color: var(--color-text-subtle);
			cursor: pointer;
			opacity: 0.8;
			transition: opacity 200ms var(--easing);
		}
		.pill:hover {
			opacity: 1;
		}

		@media (min-width: 1200px) {
			.rail {
				display: flex;
			}
			.mobile {
				display: none;
			}
		}
	`;

	private renderList() {
		return html`
			<ul class="toc-list">
				${this.sections.map(
					(s) => html`
						<li>
							<a
								href="#${s.id}"
								class="toc-link level-0 ${this._activeId === s.id ? 'active' : ''}"
								@click=${(e: MouseEvent) => this.jump(e, s.id)}
								>${s.label}</a
							>
							${s.children
								? html`<ul class="toc-sublist">
										${s.children.map(
											(c) => html`
												<li>
													<a
														href="#${c.id}"
														class="toc-link level-1 ${this._activeId === c.id ? 'active' : ''}"
														@click=${(e: MouseEvent) => this.jump(e, c.id)}
														>${c.label}</a
													>
												</li>
											`
										)}
									</ul>`
								: nothing}
						</li>
					`
				)}
			</ul>
		`;
	}

	render() {
		const chevron = html`<svg
			class="chevron ${this._collapsed ? 'collapsed' : ''}"
			xmlns="http://www.w3.org/2000/svg"
			width="14"
			height="14"
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			stroke-width="2"
			stroke-linecap="round"
			stroke-linejoin="round"
		>
			<polyline points="6 9 12 15 18 9"></polyline>
		</svg>`;

		return html`
			<!-- ≥1200px right rail -->
			<nav
				class="rail surface ${this._scrolled ? 'shown' : 'hidden-rail'}"
				aria-label="Table of contents"
			>
				<button
					type="button"
					class="rail-toggle"
					aria-expanded=${!this._collapsed}
					@click=${() => (this._collapsed = !this._collapsed)}
				>
					<span class="toc-heading">TABLE OF CONTENTS</span>
					${chevron}
				</button>
				<div class="rail-body ${this._collapsed ? 'collapsed' : ''}">${this.renderList()}</div>
			</nav>

			<!-- <1200px floating pill + popover -->
			<div class="mobile">
				${this._open
					? html`<div class="popover surface">
							<span class="toc-heading">TABLE OF CONTENTS</span>
							${this.renderList()}
						</div>`
					: nothing}
				<button
					type="button"
					class="pill"
					aria-expanded=${this._open}
					aria-label="Table of contents"
					@click=${() => (this._open = !this._open)}
				>
					<svg
						xmlns="http://www.w3.org/2000/svg"
						width="13"
						height="13"
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						stroke-width="2"
						stroke-linecap="round"
						stroke-linejoin="round"
					>
						<line x1="8" y1="6" x2="21" y2="6"></line>
						<line x1="8" y1="12" x2="21" y2="12"></line>
						<line x1="8" y1="18" x2="21" y2="18"></line>
						<line x1="3" y1="6" x2="3.01" y2="6"></line>
						<line x1="3" y1="12" x2="3.01" y2="12"></line>
						<line x1="3" y1="18" x2="3.01" y2="18"></line>
					</svg>
					<span>CONTENTS</span>
				</button>
			</div>
		`;
	}
}

declare global {
	interface HTMLElementTagNameMap {
		'x-table-of-contents': TableOfContents;
	}
}

if (typeof customElements !== 'undefined' && !customElements.get('x-table-of-contents')) {
	customElements.define('x-table-of-contents', TableOfContents);
}
