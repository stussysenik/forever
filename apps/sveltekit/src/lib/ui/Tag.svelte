<script lang="ts">
	// Thin Svelte wrapper over the <x-tag> Lit primitive (OpenSpec 002, D6).
	import '@forever/ui-lit/tag';
	import type { Snippet } from 'svelte';

	let {
		accent = false,
		icon,
		children
	}: {
		accent?: boolean;
		icon?: Snippet;
		children?: Snippet;
	} = $props();
</script>

<x-tag {accent}>
	{#if icon}<span slot="icon">{@render icon()}</span>{/if}
	{@render children?.()}
</x-tag>
