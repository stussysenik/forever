<script lang="ts">
	import { goto } from '$app/navigation';
	import { text, label } from '$lib/styles/typography';

	interface PaletteItem {
		id: string;
		label: string;
		detail: string;
		href?: string;
		refs?: string[];
	}

	const pages: PaletteItem[] = [
		{ id: 'home', label: 'Home', detail: '/', href: '/' },
		{ id: 'process', label: 'Process', detail: '/process — how I build', href: '/process', refs: ['works', 'talks', 'terminal'] },
		{ id: 'works', label: 'Works', detail: '/works — projects & demos', href: '/works', refs: ['process', 'talks', 'labs'] },
		{ id: 'talks', label: 'Talks', detail: '/talks — speaking & interviews', href: '/talks', refs: ['works', 'process'] },
		{ id: 'blog', label: 'Blog', detail: '/blog — writing & notes', href: '/blog', refs: ['now', 'books'] },
		{ id: 'photography', label: 'Photography', detail: '/photography — visual log', href: '/photography', refs: ['now', 'books', 'gallery'] },
		{ id: 'books', label: 'Books', detail: '/books — what I read', href: '/books', refs: ['blog', 'likes'] },
		{ id: 'likes', label: 'Likes', detail: '/likes — films, music, tools', href: '/likes', refs: ['books', 'gallery'] },
		{ id: 'now', label: 'Now', detail: '/now — what I&apos;m doing', href: '/now', refs: ['process', 'blog'] },
		{ id: 'cv', label: 'CV', detail: '/cv — experience & skills', href: '/cv', refs: ['works', 'talks'] },
		{ id: 'gifts', label: 'Gifts', detail: '/gifts — creative exchange', href: '/gifts', refs: ['process'] },
		{ id: 'terminal', label: 'Terminal', detail: '/terminal — CLI emulator', href: '/terminal', refs: ['os', 'scratchpad'] },
		{ id: 'gallery', label: 'Gallery', detail: '/gallery — visual works', href: '/gallery', refs: ['photography', 'likes'] },
		{ id: 'labs', label: 'Labs', detail: '/labs — experiments', href: '/labs', refs: ['works', 'terminal'] },
		{ id: 'os', label: 'OS', detail: '/os — desktop simulation', href: '/os', refs: ['terminal', 'scratchpad'] },
		{ id: 'scratchpad', label: 'Scratchpad', detail: '/scratchpad — notes', href: '/scratchpad', refs: ['terminal', 'os'] },
		{ id: 'admin', label: 'Admin', detail: '/admin — config', href: '/admin' },
	];

	let isOpen = $state(false);
	let query = $state('');
	let selectedIndex = $state(0);
	let inputEl = $state<HTMLInputElement | null>(null);

	function open() { isOpen = true; query = ''; selectedIndex = 0; }
	function close() { isOpen = false; query = ''; }

	$effect(() => {
		if (isOpen) requestAnimationFrame(() => inputEl?.focus());
	});

	$effect(() => {
		function handler(e: KeyboardEvent) {
			if (e.metaKey && e.key === 'k') {
				e.preventDefault();
				isOpen ? close() : open();
				return;
			}
			if (e.metaKey && e.key === 'p') {
				e.preventDefault();
				isOpen ? close() : open();
				return;
			}
			// "/" opens the palette (unless typing in a field) — matches the footer hint
			if (e.key === '/' && !isOpen) {
				const el = e.target as HTMLElement;
				const typing = el?.tagName === 'INPUT' || el?.tagName === 'TEXTAREA' || el?.isContentEditable;
				if (!typing) { e.preventDefault(); open(); return; }
			}
			if (e.key === 'Escape' && isOpen) { close(); return; }
			if (isOpen) {
				if (e.key === 'ArrowDown') { e.preventDefault(); selectedIndex = Math.min(selectedIndex + 1, items.length - 1); return; }
				if (e.key === 'ArrowUp') { e.preventDefault(); selectedIndex = Math.max(selectedIndex - 1, 0); return; }
				if (e.key === 'Enter') {
					e.preventDefault();
					const item = items[selectedIndex];
					if (item?.href) { close(); goto(item.href); }
					return;
				}
			}
		}
		// Footer "/ for CMDs" chip (and any other UI) can open the palette via this event
		function openHandler() { if (!isOpen) open(); }
		window.addEventListener('keydown', handler);
		window.addEventListener('open-command-palette', openHandler);
		return () => {
			window.removeEventListener('keydown', handler);
			window.removeEventListener('open-command-palette', openHandler);
		};
	});

	let items = $derived(
		query
			? pages.filter(p =>
				p.label.toLowerCase().includes(query.toLowerCase()) ||
				p.detail.toLowerCase().includes(query.toLowerCase()) ||
				p.id.toLowerCase().includes(query.toLowerCase()) ||
				(p.refs || []).some(r => r.toLowerCase().includes(query.toLowerCase()))
			)
			: pages
	);
</script>

{#if isOpen}
	<div class="palette-overlay" role="presentation" onclick={close}></div>
	<div class="palette">
		<div class="palette-header">
			<input
				type="text"
				bind:value={query}
				bind:this={inputEl}
				placeholder="Jump to page..."
				class="palette-input"
			/>
			<span class="palette-hint">Cmd+K</span>
		</div>
		{#if items.length > 0}
			<ul class="palette-list">
				{#each items as item, i}
					<li>
						<button
							onclick={() => { close(); if (item.href) goto(item.href); }}
							class="palette-item"
							class:selected={i === selectedIndex}
						>
							<div class="palette-item-left">
								<span class="palette-item-label">{item.label}</span>
								<span class="palette-item-detail">{item.detail}</span>
							</div>
							{#if item.refs}
								<div class="palette-item-refs">
									{#each item.refs as ref}
										<span class="palette-ref">→ {ref}</span>
									{/each}
								</div>
							{/if}
						</button>
					</li>
				{/each}
			</ul>
		{:else}
			<div class="palette-empty">No pages match "{query}"</div>
		{/if}
	</div>
{/if}

<style>
	.palette-overlay {
		position: fixed; inset: 0; z-index: 2000;
		background: hsl(0 0% 0% / 0.25);
		backdrop-filter: blur(2px); -webkit-backdrop-filter: blur(2px);
	}
	.palette {
		position: fixed; top: 20%; left: 50%; transform: translateX(-50%);
		z-index: 2001; width: 100%; max-width: 520px;
		background: var(--color-bg); border: 1px solid var(--border-color);
		border-radius: var(--radius-md); box-shadow: var(--shadow-lg);
		overflow: hidden;
	}
	.palette-header {
		display: flex; align-items: center; gap: var(--space-sm);
		padding: var(--space-sm) var(--space-md);
		border-bottom: 1px solid var(--border-color-subtle);
	}
	.palette-input {
		flex: 1; background: transparent; border: none; outline: none;
		font-family: var(--font-mono); font-size: var(--font-size-sm);
		color: var(--color-text); padding: var(--space-xs) 0;
	}
	.palette-input::placeholder { color: var(--color-text-subtle); }
	.palette-hint {
		font-family: var(--font-mono); font-size: var(--font-size-2xs);
		color: var(--color-text-subtle); background: var(--color-bg-alt);
		padding: var(--space-2xs) var(--space-xs); border-radius: var(--radius-xs);
		border: 1px solid var(--border-color-subtle);
	}
	.palette-list {
		list-style: none; max-height: 320px; overflow-y: auto;
		padding: var(--space-xs);
	}
	.palette-item {
		display: flex; align-items: center; justify-content: space-between;
		width: 100%; text-align: left; background: transparent; border: none;
		padding: var(--space-sm) var(--space-md); border-radius: var(--radius-sm);
		cursor: pointer; transition: background var(--duration-fast) var(--easing);
		gap: var(--space-md);
	}
	.palette-item:hover, .palette-item.selected {
		background: var(--color-bg-alt);
	}
	.palette-item-left {
		display: flex; flex-direction: column; gap: var(--space-2xs); min-width: 0;
	}
	.palette-item-label {
		font-family: var(--font-sans); font-size: var(--font-size-sm);
		font-weight: 500; color: var(--color-text);
	}
	.palette-item-detail {
		font-family: var(--font-mono); font-size: var(--font-size-2xs);
		color: var(--color-text-muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
	}
	.palette-item-refs {
		display: none; gap: var(--space-xs); flex-shrink: 0;
	}
	.palette-ref {
		font-family: var(--font-mono); font-size: var(--font-size-2xs);
		color: var(--color-text-subtle);
	}
	.palette-empty {
		padding: var(--space-lg) var(--space-md);
		font-family: var(--font-mono); font-size: var(--font-size-xs);
		color: var(--color-text-muted); text-align: center;
	}

	@media (min-width: 640px) {
		.palette { top: 25%; }
		.palette-item-refs { display: flex; }
	}
</style>
