<script lang="ts">
	// Thin Svelte wrapper over the <x-card> Lit primitive (OpenSpec 002, D6).
	import '@forever/ui-lit/card';
	import type { Snippet } from 'svelte';

	let {
		raised = false,
		interactive = false,
		children
	}: {
		raised?: boolean;
		interactive?: boolean;
		children?: Snippet;
	} = $props();
</script>

<x-card {raised} {interactive}>{@render children?.()}</x-card>
