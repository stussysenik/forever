/**
 * Seeds the "Anatomy of a note" reference post into Sanity — the CMS twin
 * of src/lib/posts/content/anatomy-of-a-note.md.
 *
 * Usage:
 *   SANITY_WRITE_TOKEN=sk... bun scripts/seed-sanity-anatomy.ts
 *
 * Get a token: sanity.io/manage → project py21y2h1 → API → Tokens →
 * "Editor" permissions. The token is needed only for this one-off write;
 * the site itself reads the dataset publicly.
 *
 * NOTES
 * - Uses createOrReplace with a stable _id, so re-running is idempotent.
 * - Sanity's data layer is schemaless: the `code` blocks below import fine
 *   even if the Studio schema has no `code` type yet — the site renders
 *   them via PortableTextCode.svelte. To EDIT them in the Studio, add
 *   sanity-plugin-code-input (or a {name: 'code'} type) to the schema.
 * - Both pipelines share the slug `anatomy-of-a-note`. The local markdown
 *   file shadows the CMS version (markdown wins slug collisions), so after
 *   importing, delete src/lib/posts/content/anatomy-of-a-note.md and
 *   rebuild to let the Sanity version take over — pixel-identical.
 * - The hero/screenshot image is uploaded from static/screenshots/home.png.
 */
import { createClient } from '@sanity/client';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const token = process.env.SANITY_WRITE_TOKEN;
if (!token) {
	console.error('Missing SANITY_WRITE_TOKEN. See the header of this script.');
	process.exit(1);
}

const client = createClient({
	projectId: process.env.VITE_SANITY_PROJECT_ID || 'py21y2h1',
	dataset: process.env.VITE_SANITY_DATASET || 'production',
	apiVersion: '2024-01-01',
	useCdn: false,
	token,
});

// ---- tiny PortableText builders (every node needs a unique _key) ----
let keyCounter = 0;
const key = () => `anatomy${(keyCounter++).toString(36).padStart(4, '0')}`;

type Mark = string;
interface SpanDef {
	text: string;
	marks?: Mark[];
}

function block(
	style: string,
	spans: (string | SpanDef)[],
	extra: Record<string, unknown> = {}
) {
	return {
		_type: 'block',
		_key: key(),
		style,
		markDefs: (extra.markDefs as unknown[]) ?? [],
		children: spans.map((span) => ({
			_type: 'span',
			_key: key(),
			text: typeof span === 'string' ? span : span.text,
			marks: typeof span === 'string' ? [] : span.marks ?? [],
		})),
		...extra,
	};
}

const p = (...spans: (string | SpanDef)[]) => block('normal', spans);
const h2 = (text: string) => block('h2', [text]);
const h3 = (text: string) => block('h3', [text]);
const quote = (text: string) => block('blockquote', [text]);
const li = (text: string, listItem: 'bullet' | 'number') =>
	block('normal', [text], { listItem, level: 1 });
const codeBlock = (language: string, code: string) => ({
	_type: 'code',
	_key: key(),
	language,
	code,
});
// Display math: raw LaTeX in the document, typeset server-side at request
// time (math.server.ts). Inline math needs no builder at all — it's just
// $...$ inside an ordinary paragraph span.
const mathBlock = (latex: string) => ({
	_type: 'math',
	_key: key(),
	latex,
});

async function main() {
	// Upload the demo image so the CMS post exercises the image pipeline too.
	const root = dirname(dirname(fileURLToPath(import.meta.url)));
	const imageAsset = await client.assets.upload(
		'image',
		readFileSync(join(root, 'static/screenshots/home.png')),
		{ filename: 'anatomy-home.png' }
	);

	const linkKey = key();

	const body = [
		p(
			'This is the reference note. Every atomic piece the blog can render appears in it at least once — so it doubles as a visual regression page: if a future change breaks a style, it breaks visibly here first. It is deliberately long, because the long-form apparatus (the table of contents on the right, the reading progress bar up top, the scroll-spy highlighting) only proves itself on posts with real length.'
		),
		p(
			'A note like this exists in both pipelines. This body is Portable Text from Sanity; the same document also lives as a markdown file so the two renderers can be compared pixel for pixel.'
		),

		h2('Text atoms'),
		p(
			'The paragraph is the workhorse. Emphasis comes in three weights: ',
			{ text: 'strong for load-bearing claims', marks: ['strong'] },
			', ',
			{ text: 'italics for tone and titles', marks: ['em'] },
			', and ',
			{ text: 'inline code', marks: ['code'] },
			' for identifiers like ',
			{ text: 'BlogPostMeta', marks: ['code'] },
			'.'
		),
		block(
			'normal',
			[
				'Links are accent-colored and underlined, like this one to ',
				{ text: 'Are.na', marks: [linkKey] },
				'. The underline offset keeps descenders readable.',
			],
			{
				markDefs: [{ _type: 'link', _key: linkKey, href: 'https://www.are.na' }],
			}
		),

		h3('The pull quote'),
		quote(
			"Design systems don't prevent drift by policing it. They prevent drift by making there be exactly one place the style could come from."
		),

		h3('Lists, ordered and not'),
		li('atomic notes over essays', 'bullet'),
		li('tokens over hex codes', 'bullet'),
		li('one layout over two near-identical ones', 'bullet'),
		li('Write the markdown file or the Studio draft.', 'number'),
		li('The build merges both feeds and sorts by date.', 'number'),
		li('The reader never learns which one you chose.', 'number'),

		h2('Code'),
		p(
			'Inline code handles identifiers; code blocks handle real listings. (Markdown posts get Shiki colors at build time; CMS blocks render as plain listings — same chrome, no runtime highlighter.)'
		),
		codeBlock(
			'typescript',
			'// The whole hybrid feed, in essence.\nconst posts = [...markdownPostMetas(), ...sanityMetas].sort(\n\t(a, b) => +new Date(b.publishedAt) - +new Date(a.publishedAt)\n);'
		),

		h2('Math'),
		p(
			'LaTeX renders server-side via KaTeX — no client-side JS, just CSS. Inline math sits in the text flow, like Euler’s identity $e^{i\\pi} + 1 = 0$ or a quick derivative $\\frac{d}{dx} x^n = n x^{n-1}$, while display math gets its own line:'
		),
		mathBlock('\\int_0^1 x^2 \\, dx = \\frac{1}{3}'),
		mathBlock('\\mathbf{v}_{\\text{out}} = \\sum_{i=0}^{n} w_i \\cdot \\mathbf{v}_i'),

		h2('Structure atoms'),
		h3('Images'),
		p('Images get a rounded hairline frame and never overflow the measure:'),
		{
			_type: 'image',
			_key: key(),
			asset: { _type: 'reference', _ref: imageAsset._id },
		},

		h2('The long-form apparatus'),
		h3('Table of contents'),
		p(
			'On wide screens, the outline of this very post floats to the right, scroll-spying as you read. Under 1200px it collapses into the CONTENTS pill at the bottom-right. It is built from the rendered headings after mount, so it works identically for markdown and Sanity bodies.'
		),
		h3('Reading progress'),
		p(
			'The 2px accent line pinned to the top of the viewport is the reading progress bar — a pure transform: scaleX(), compositor-only, no scroll jank.'
		),
		h3('Share, adjacent posts, subscribe'),
		p(
			"Below this post you'll find the share row (copy link, X, email), the older/newer navigation, and the subscribe box pointing at the RSS and JSON feeds."
		),

		h2('Why one reference post'),
		p(
			'A design system survives on proof, not promises. Components drift when no page exercises them; this page exercises all of them, every build. If the markdown pipeline and the Sanity pipeline ever disagree, this post — which exists in both — is where the disagreement becomes a screenshot.'
		),
	];

	const doc = {
		_id: 'post.anatomy-of-a-note',
		_type: 'post',
		title: 'Anatomy of a note: every atomic piece, in one post',
		slug: { _type: 'slug', current: 'anatomy-of-a-note' },
		publishedAt: '2026-06-12',
		excerpt:
			'The reference post — every typographic atom and long-form reading feature this blog supports, from headings and pull quotes to the table of contents, reading progress, and share tools.',
		tags: ['meta', 'design-system', 'reference'],
		body,
	};

	const result = await client.createOrReplace(doc);
	console.log(`✔ Seeded ${result._id}`);
	console.log(
		'Now delete src/lib/posts/content/anatomy-of-a-note.md and rebuild to let the Sanity version take over.'
	);
}

main().catch((err) => {
	console.error(err);
	process.exit(1);
});
