<script lang="ts">
	// Thin Svelte wrapper over the <x-badge> Lit primitive (OpenSpec 002, D6).
	import '@forever/ui-lit/badge';
	import type { Snippet } from 'svelte';

	let {
		variant = 'default',
		children
	}: {
		variant?: 'default' | 'design' | 'technology' | 'art' | 'film';
		children?: Snippet;
	} = $props();
</script>

<x-badge {variant}>{@render children?.()}</x-badge>
