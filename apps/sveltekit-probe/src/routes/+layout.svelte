<script lang="ts">
	import { onMount } from 'svelte';
	// The cross-framework token contract — global, SSR-safe (plain CSS).
	import '@forever/tokens/tokens.css';
	import './app-shell.css';

	let { children } = $props();

	onMount(async () => {
		// Browser-only: registering <x-theme-switcher> touches `customElements`,
		// which does not exist during SSR. Dynamic import keeps Lit off the server.
		await import('@forever/ui-lit');
	});
</script>

{@render children()}
