<script lang="ts">
	// Thin Svelte wrapper over the <x-table-of-contents> Lit chrome (OpenSpec 002, D6).
	// `sections` is page data, passed straight through as a DOM property.
	import '@forever/ui-lit/table-of-contents';
	import type { TocSection } from '@forever/ui-lit';

	let { sections }: { sections: TocSection[] } = $props();

	let el: HTMLElement & { sections?: TocSection[] };

	$effect(() => {
		if (el) el.sections = sections;
	});
</script>

<x-table-of-contents bind:this={el}></x-table-of-contents>
