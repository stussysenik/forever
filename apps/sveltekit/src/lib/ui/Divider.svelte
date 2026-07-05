<script lang="ts">
	// Thin Svelte wrapper over the <x-divider> Lit primitive (OpenSpec 002, D6).
	import '@forever/ui-lit/divider';

	let {
		orientation = 'horizontal'
	}: {
		orientation?: 'horizontal' | 'vertical';
	} = $props();
</script>

<x-divider {orientation}></x-divider>
