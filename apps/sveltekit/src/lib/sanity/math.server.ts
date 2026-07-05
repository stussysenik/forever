/**
 * Server-side KaTeX rendering for Sanity portable text.
 *
 * Markdown posts get math for free at build time (remark-math + rehype-katex
 * in svelte.config.js). CMS posts can't — Sanity stores raw LaTeX, and the
 * naive fix ships the ~70KB KaTeX runtime to every reader. Instead we render
 * here, in the server load, so the client receives finished markup and the
 * only math cost in the browser is the KaTeX CSS PostLayout already imports.
 * The `.server.ts` suffix makes SvelteKit enforce that boundary: importing
 * this from client code is a build error, so katex can never leak into the
 * bundle by accident.
 *
 * Two authoring forms, mirroring markdown:
 * - display math: a custom `math` block in the Studio (one `latex` text
 *   field — schema in docs/sanity-studio-blog.md)
 * - inline math: `$...$` inside any normal paragraph, so authors never
 *   leave the text flow for a quick $e^{i\pi} + 1 = 0$
 */
import katex from 'katex';
import type { PortableTextBlock } from '@portabletext/types';

const KATEX_OPTS = {
	// 'html' matches the mdsvex config — skip the hidden MathML twin KaTeX
	// emits by default, halving the markup for identical visuals.
	output: 'html' as const,
	// A typo in one formula should render as red text, not 500 the page.
	throwOnError: false
};

/**
 * Pandoc's single-dollar rule, the standard defence against currency:
 * the opening $ must not be followed by whitespace, the closing $ must not
 * be preceded by whitespace nor followed by a digit. "costs $5 and $10"
 * survives untouched; "$e^{i\pi}$" renders. `\$` escapes a literal dollar.
 */
const INLINE_MATH = /\$(?!\s)((?:\\.|[^$\\])+?)(?<!\s)\$(?!\d)/g;

function render(latex: string, displayMode: boolean): string {
	return katex.renderToString(latex, { ...KATEX_OPTS, displayMode });
}

type Span = { _type: string; _key?: string; text?: string; marks?: string[] };

/**
 * Split one text span into alternating text spans and pre-rendered
 * `inlineMath` children. Marks (bold, links) carry over to the text pieces;
 * math itself takes no marks — LaTeX controls its own typography.
 */
function splitSpan(span: Span): Span[] {
	const text = span.text ?? '';
	const out: Span[] = [];
	let cursor = 0;
	let i = 0;

	for (const match of text.matchAll(INLINE_MATH)) {
		const start = match.index ?? 0;
		if (start > cursor) {
			out.push({ ...span, _key: `${span._key}-t${i}`, text: text.slice(cursor, start) });
		}
		out.push({
			_type: 'inlineMath',
			_key: `${span._key}-m${i}`,
			html: render(match[1], false)
		} as Span);
		cursor = start + match[0].length;
		i++;
	}

	if (i === 0) return [span]; // no math — hand back the original untouched
	if (cursor < text.length) {
		out.push({ ...span, _key: `${span._key}-t${i}`, text: text.slice(cursor) });
	}
	return out;
}

/**
 * Walk a portable text body and replace every piece of LaTeX with rendered
 * HTML. Pure: returns new blocks, never mutates Sanity's response.
 */
export function renderSanityMath(body: PortableTextBlock[]): PortableTextBlock[] {
	return body.map((block) => {
		const b = block as PortableTextBlock & { latex?: string; code?: string; children?: Span[] };

		if (b._type === 'math') {
			// Tolerate field-name drift (`latex` per our schema, `code`/`body`
			// from other math plugins) — same schemaless-data stance as
			// PortableTextCode.
			const latex = b.latex ?? b.code ?? (b as { body?: string }).body ?? '';
			return { ...b, html: render(latex, true) };
		}

		if (b._type === 'block' && Array.isArray(b.children)) {
			// `$` is necessary but not sufficient (currency!) — only rebuild the
			// block when splitSpan actually produced math, so untouched blocks
			// keep referential identity.
			let changed = false;
			const children = b.children.flatMap((c) => {
				if (c._type !== 'span' || !c.text?.includes('$')) return [c];
				const pieces = splitSpan(c);
				if (pieces.length !== 1 || pieces[0] !== c) changed = true;
				return pieces;
			});
			return changed ? { ...b, children } : block;
		}

		return block;
	});
}
