import { LitElement, html, css, nothing } from 'lit';
import { themeMachine, type Theme } from '@forever/core';
import { MachineController } from './machine-controller.js';

/**
 * `<x-theme-switcher>` — the OpenSpec-002 Phase 1 proof slice.
 *
 * Exercises every hard case of the seam in one component:
 *  1. Its `static styles` read `--color-*` tokens THROUGH the Shadow DOM
 *     boundary (custom properties inherit in; UnoCSS utility strings would not).
 *  2. It drives the real `theme.ts` xstate machine via {@link MachineController}
 *     — no `@xstate/svelte`.
 *  3. Toggling flips `data-theme` on `:root` (the machine's `applyTheme` action);
 *     that change propagates back across the boundary and re-paints these styles.
 *  4. It is client-upgraded; it carries no SSR-critical content, so it SSRs as an
 *     empty custom element and upgrades on hydration — no FOUC of page content.
 *
 * Authored decorator-free on purpose: keeps transpilation trivial across the
 * workspace boundary (no `experimentalDecorators`/`useDefineForClassFields`
 * coupling for every consuming host).
 */
export class ThemeSwitcher extends LitElement {
	static styles = css`
		:host {
			/* Shrink-to-fit icon button: no container-type (inline-size containment
			   would collapse the host to 0 width). */
			display: inline-flex;
		}
		.theme-toggle {
			display: inline-flex;
			align-items: center;
			justify-content: center;
			background: transparent;
			border: none;
			cursor: pointer;
			padding: 2px;
			line-height: 0;
			/* Tokens cross the shadow boundary — proof criterion 1. */
			color: var(--color-text-subtle);
			transition: color var(--duration-fast, 120ms) linear;
		}
		.theme-toggle:hover {
			color: var(--color-text);
		}
		.theme-toggle.dark {
			color: var(--color-text-muted);
		}
		.theme-toggle.dark:hover {
			color: var(--color-text);
		}
	`;

	private readonly theme = new MachineController(this, themeMachine);

	private get currentTheme(): Theme {
		return this.theme.snapshot?.context.theme ?? 'minimal';
	}

	private get isDark(): boolean {
		return this.currentTheme === 'terminal';
	}

	private readonly toggle = (): void => {
		const next: Theme = this.isDark ? 'minimal' : 'terminal';
		this.theme.send({ type: 'SET_THEME', theme: next });
	};

	render() {
		const dark = this.isDark;
		return html`
			<button
				class="theme-toggle ${dark ? 'dark' : ''}"
				@click=${this.toggle}
				aria-label=${dark ? 'Switch to light theme' : 'Switch to dark theme'}
				title=${dark ? 'Light' : 'Dark'}
			>
				<!-- Hollow ring in light, filled in dark — matches the source command bar. -->
				<svg viewBox="0 0 16 16" width="13" height="13" aria-hidden="true">
					<circle cx="8" cy="8" r="6" fill="none" stroke="currentColor" stroke-width="1.6"></circle>
					${dark
						? html`<circle cx="8" cy="8" r="3.4" fill="currentColor"></circle>`
						: nothing}
				</svg>
			</button>
		`;
	}
}

declare global {
	interface HTMLElementTagNameMap {
		'x-theme-switcher': ThemeSwitcher;
	}
}

if (typeof customElements !== 'undefined' && !customElements.get('x-theme-switcher')) {
	customElements.define('x-theme-switcher', ThemeSwitcher);
}
