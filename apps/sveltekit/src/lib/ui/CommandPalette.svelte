<script lang="ts">
	// Thin Svelte wrapper over the <x-command-palette> Lit chrome (OpenSpec 002, D6).
	// The page list is THIS app's route data and stays here; the element is generic.
	// Navigation is intercepted: the element fires a cancelable `x-navigate` event,
	// we preventDefault() and route via SvelteKit's client-side `goto`.
	import { goto } from '$app/navigation';
	import '@forever/ui-lit/command-palette';
	import type { PaletteItem } from '@forever/ui-lit';

	const pages: PaletteItem[] = [
		{ id: 'home', label: 'Home', detail: '/', href: '/' },
		{ id: 'process', label: 'Process', detail: '/process — how I build', href: '/process', refs: ['works', 'talks', 'terminal'] },
		{ id: 'works', label: 'Works', detail: '/works — projects & demos', href: '/works', refs: ['process', 'talks', 'labs'] },
		{ id: 'talks', label: 'Talks', detail: '/talks — speaking & interviews', href: '/talks', refs: ['works', 'process'] },
		{ id: 'blog', label: 'Blog', detail: '/blog — writing & notes', href: '/blog', refs: ['now', 'books'] },
		{ id: 'photography', label: 'Photography', detail: '/photography — visual log', href: '/photography', refs: ['now', 'books', 'gallery'] },
		{ id: 'books', label: 'Books', detail: '/books — what I read', href: '/books', refs: ['blog', 'likes'] },
		{ id: 'likes', label: 'Likes', detail: '/likes — films, music, tools', href: '/likes', refs: ['books', 'gallery'] },
		{ id: 'now', label: 'Now', detail: "/now — what I'm doing", href: '/now', refs: ['process', 'blog'] },
		{ id: 'cv', label: 'CV', detail: '/cv — experience & skills', href: '/cv', refs: ['works', 'talks'] },
		{ id: 'gifts', label: 'Gifts', detail: '/gifts — creative exchange', href: '/gifts', refs: ['process'] },
		{ id: 'terminal', label: 'Terminal', detail: '/terminal — CLI emulator', href: '/terminal', refs: ['os', 'scratchpad'] },
		{ id: 'gallery', label: 'Gallery', detail: '/gallery — visual works', href: '/gallery', refs: ['photography', 'likes'] },
		{ id: 'labs', label: 'Labs', detail: '/labs — experiments', href: '/labs', refs: ['works', 'terminal'] },
		{ id: 'os', label: 'OS', detail: '/os — desktop simulation', href: '/os', refs: ['terminal', 'scratchpad'] },
		{ id: 'scratchpad', label: 'Scratchpad', detail: '/scratchpad — notes', href: '/scratchpad', refs: ['terminal', 'os'] },
		{ id: 'admin', label: 'Admin', detail: '/admin — config', href: '/admin' }
	];

	let el: HTMLElement & { items?: PaletteItem[] };

	$effect(() => {
		if (!el) return;
		el.items = pages;
		const onNavigate = (e: Event) => {
			const href = (e as CustomEvent<{ href: string }>).detail?.href;
			if (!href) return;
			e.preventDefault(); // take over routing from the element's location.assign fallback
			goto(href);
		};
		el.addEventListener('x-navigate', onNavigate);
		return () => el.removeEventListener('x-navigate', onNavigate);
	});
</script>

<x-command-palette bind:this={el}></x-command-palette>
