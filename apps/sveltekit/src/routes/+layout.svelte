<script lang="ts">
	import 'uno.css';
	import '../app.css';
	import { onMount } from 'svelte';
	import { page } from '$app/stores';
	import { afterNavigate, onNavigate } from '$app/navigation';
	import { useMachine } from '@xstate/svelte';
	import { siteConfig, socialLinks, profile } from '$lib/data/content';
	import CommandPalette from '$lib/components/CommandPalette.svelte';
	import ShellHeader from '$lib/components/ShellHeader.svelte';
	import ShellFooter from '$lib/components/ShellFooter.svelte';
	import { highlightMachine } from '$lib/machines/highlight';
	import { overlapDetector } from '$lib/utils/overlap-detector';
	import { flickerLink } from '$lib/utils/motion';

	let { children } = $props();

	let currentPath = $state('');
	let mounted = $state(false);

	onMount(() => {
		mounted = true;
		useMachine(highlightMachine);

		// EXPERIMENTAL motion: stepped flicker on external links (capture phase,
		// non-blocking — navigation proceeds normally). See $lib/utils/motion.ts.
		const onClick = (e: MouseEvent) => {
			const anchor = (e.target as HTMLElement)?.closest?.('a');
			if (!anchor) return;
			const href = anchor.getAttribute('href') ?? '';
			const external =
				anchor.target === '_blank' ||
				(/^https?:\/\//.test(href) && !href.startsWith(location.origin));
			if (external) flickerLink(anchor);
		};
		document.addEventListener('click', onClick, true);
		return () => document.removeEventListener('click', onClick, true);
	});

	$effect(() => {
		currentPath = $page.url.pathname;
	});

	afterNavigate(() => {
		document.documentElement.scrollTop = 0;
	});

	onNavigate((navigation) => {
		if (!document.startViewTransition) return;
		return new Promise((resolve) => {
			document.startViewTransition(async () => {
				resolve();
				await navigation.complete;
			});
		});
	});

	function handleGlobalKeydown(e: KeyboardEvent) {
		if (typeof document === 'undefined') return;
		if (e.ctrlKey && e.shiftKey && e.altKey && e.code === 'KeyD') {
			e.preventDefault();
			overlapDetector.toggle();
			return;
		}
	}
</script>

<svelte:window onkeydown={handleGlobalKeydown} />
<svelte:body class:scroll-lock={currentPath === '/process'} />

<svelte:head>
	<title>{siteConfig.title}</title>
	<meta name="viewport" content="width=device-width, initial-scale=1" />
</svelte:head>

<CommandPalette />

<ShellHeader {currentPath} />

<main class="shell-main">
	{@render children()}
</main>

<ShellFooter {currentPath} />

<style>
	.shell-main {
		padding-top: var(--space-4xl);
		padding-bottom: 100px;
		min-height: 100vh;
	}
</style>
