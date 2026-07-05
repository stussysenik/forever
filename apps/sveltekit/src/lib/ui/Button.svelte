<script lang="ts">
	// Thin Svelte wrapper over the <x-button> Lit primitive (OpenSpec 002, D6).
	// App code imports THIS and never sees the Web Component seam — idiomatic
	// Svelte props/events/snippets on the flagship. Other forever-hosts use the
	// raw <x-button> tag with zero re-authoring.
	//
	// Importing the primitive registers the custom element. The define is guarded
	// by `typeof customElements !== 'undefined'`, so this import is a no-op under
	// SSR and only upgrades the chrome client-side; slotted content is light DOM
	// and SSRs into the initial HTML.
	import '@forever/ui-lit/button';
	import type { Snippet } from 'svelte';

	let {
		variant = 'solid',
		size = 'md',
		disabled = false,
		type = 'button',
		onclick,
		children
	}: {
		variant?: 'solid' | 'outline' | 'ghost' | 'subtle';
		size?: 'sm' | 'md';
		disabled?: boolean;
		type?: 'button' | 'submit' | 'reset';
		onclick?: (e: MouseEvent) => void;
		children?: Snippet;
	} = $props();
</script>

<!--
	The interactive element is the native <button> inside <x-button>'s shadow root;
	it is keyboard-accessible and its click composes out across the boundary. Svelte's
	a11y linter can't see through the shadow DOM, so these two rules are false positives.
-->
<!-- svelte-ignore a11y_click_events_have_key_events -->
<!-- svelte-ignore a11y_no_static_element_interactions -->
<x-button {variant} {size} {disabled} {type} {onclick}>{@render children?.()}</x-button>
