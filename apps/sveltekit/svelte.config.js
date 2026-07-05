import { mdsvex } from 'mdsvex';
import adapter from '@sveltejs/adapter-vercel';
import rehypeKatex from 'rehype-katex';
import remarkMath from 'remark-math';

/** @type {import('mdsvex').MdsvexOptions} */
const mdsvexOptions = {
	extensions: ['.svx', '.md'],
	remarkPlugins: [[remarkMath, { singleDollar: true }]],
	rehypePlugins: [[rehypeKatex, { output: 'html' }]],
	highlight: {
		highlighter: async (code, lang) => {
			const { codeToHtml } = await import('shiki');
			const html = await codeToHtml(code, {
				lang: lang || 'text',
				theme: 'github-dark-dimmed'
			});
			return `{@html \`${html.replace(/`/g, '\\`')}\` }`;
		}
	}
};

/** @type {import('@sveltejs/kit').Config} */
const config = {
	compilerOptions: {
		runes: ({ filename }) => filename.split(/[/\\]/).includes('node_modules') ? undefined : true
	},
	kit: {
		adapter: adapter(),
		prerender: {
			// /blog/[slug] is data-driven (Sanity CMS + local markdown). A build
			// with no CMS data and no publishable markdown yields an empty feed,
			// so the crawler legitimately never reaches it — that's not a failure.
			// Any OTHER unseen prerenderable route still hard-fails (real bug).
			handleUnseenRoutes: ({ routes }) => {
				const unexpected = routes.filter((id) => id !== '/blog/[slug]');
				if (unexpected.length) {
					throw new Error(
						`Unseen prerenderable routes: ${unexpected.join(', ')}`
					);
				}
				console.warn('No publishable blog posts found — skipping /blog/[slug] prerender.');
			},
			handleHttpError: ({ path, referrer, message }) => {
				if (path.startsWith('/labs/') || path === '/feed.xml' || path === '/feed.json') {
					console.warn(`Ignoring missing route: ${path}`);
					return;
				}
				// A missing cover is by design non-fatal: CoverGrid renders a
				// typographic spine for any item whose art hasn't been fetched
				// (see src/lib/data/library.ts). Don't fail the build over it.
				if (path.startsWith('/covers/')) {
					console.warn(`Missing cover (renders as spine): ${path}`);
					return;
				}
				throw new Error(message);
			}
		}
	},
	preprocess: [mdsvex(mdsvexOptions)],
	extensions: ['.svelte', '.svx', '.md']
};

export default config;
