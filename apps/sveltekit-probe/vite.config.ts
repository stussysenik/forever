import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

export default defineConfig({
	plugins: [sveltekit()],
	// @forever/ui-lit (and its lit dep) are client-upgraded only; we import them
	// dynamically in onMount so SSR never evaluates Lit (no `customElements` on
	// the server). No special SSR externalization needed for the proof.
	server: { port: 5180 },
	preview: { port: 5180 }
});
