import adapter from '@sveltejs/adapter-node';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';

/** @type {import('@sveltejs/kit').Config} */
const config = {
	preprocess: vitePreprocess(),
	kit: {
		// adapter-node gives a real, runnable SSR server (`node build`) so the
		// proof slice is verified against genuine server-rendered HTML, not a
		// dev-only mock. (The real flagship uses adapter-vercel; equivalent SSR.)
		adapter: adapter()
	},
	compilerOptions: {
		// <x-theme-switcher> is a custom element; don't warn on the unknown tag.
		customElement: false
	}
};

export default config;
