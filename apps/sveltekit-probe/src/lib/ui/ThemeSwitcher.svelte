<script lang="ts">
	// Thin Svelte wrapper over the <x-theme-switcher> Lit primitive (D8).
	//
	// App code imports THIS component and never sees the Web Component seam —
	// idiomatic Svelte ergonomics on the flagship. Other forever-hosts (Eleventy,
	// Astro) would use the raw `<x-theme-switcher>` tag instead, with zero
	// re-authoring of the switcher logic.
	//
	// The custom element itself is registered browser-only in +layout.svelte. On
	// the server this renders as an empty <x-theme-switcher></x-theme-switcher>
	// (chrome, not content) and upgrades on hydration.
</script>

<x-theme-switcher></x-theme-switcher>
