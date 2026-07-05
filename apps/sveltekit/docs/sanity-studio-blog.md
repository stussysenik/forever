# Sanity Studio — focused blog authoring setup

The site renders whatever the dataset holds (Sanity is schemaless at the data
layer), but the *Studio editing flow* is only as good as the schema. This is
the recommended `post` schema so that logging in drops you straight into a
focused, everything-at-hand writing surface — every atom the site can render
is editable, nothing else clutters the form.

## Recommended `post` schema

```ts
// schemas/post.ts — in your Studio project
import { defineField, defineType } from 'sanity';

export default defineType({
	name: 'post',
	title: 'Note',
	type: 'document',
	fields: [
		defineField({ name: 'title', type: 'string', validation: (r) => r.required() }),
		defineField({
			name: 'slug',
			type: 'slug',
			options: { source: 'title' }, // one click generates the URL
			validation: (r) => r.required(),
		}),
		defineField({
			name: 'publishedAt',
			type: 'date', // date-only keeps the feed sort simple
			initialValue: () => new Date().toISOString().slice(0, 10),
		}),
		defineField({
			name: 'excerpt',
			type: 'text',
			rows: 3,
			description: 'Shows on the /blog card and in feeds. 1–2 sentences.',
		}),
		defineField({ name: 'tags', type: 'array', of: [{ type: 'string' }], options: { layout: 'tags' } }),
		defineField({
			name: 'image',
			type: 'image',
			options: { hotspot: true }, // crop control for the featured image
		}),
		defineField({
			name: 'body',
			type: 'array',
			of: [
				{
					type: 'block',
					// Only the styles the site styles — no dead options in the toolbar.
					styles: [
						{ title: 'Normal', value: 'normal' },
						{ title: 'H2', value: 'h2' },
						{ title: 'H3', value: 'h3' },
						{ title: 'Pull quote', value: 'blockquote' },
					],
					marks: {
						decorators: [
							{ title: 'Bold', value: 'strong' },
							{ title: 'Italic', value: 'em' },
							{ title: 'Code', value: 'code' },
						],
					},
				},
				{ type: 'image', options: { hotspot: true } },
				{ type: 'code' }, // requires the plugin below
				{ type: 'math' }, // display math — custom type below
			],
		}),
	],
	preview: {
		select: { title: 'title', subtitle: 'publishedAt', media: 'image' },
	},
});
```

## Math in the Studio

Display math is a one-field custom type — no plugin needed:

```ts
// schemas/math.ts — register alongside post.ts
import { defineField, defineType } from 'sanity';

export default defineType({
	name: 'math',
	title: 'Math (LaTeX)',
	type: 'object',
	fields: [
		defineField({
			name: 'latex',
			type: 'text',
			rows: 3,
			description: 'Display-mode LaTeX, e.g. \\int_0^1 x^2 \\, dx = \\frac{1}{3}',
			validation: (r) => r.required(),
		}),
	],
	preview: {
		select: { latex: 'latex' },
		prepare: ({ latex }) => ({ title: latex, subtitle: 'Math (display)' }),
	},
});
```

Inline math needs no schema at all: type `$e^{i\pi} + 1 = 0$` inside any
paragraph. The site typesets both server-side at request time
(`src/lib/sanity/math.server.ts`) — readers get finished KaTeX HTML, never
the ~70KB KaTeX runtime. Dollar amounts are safe (`costs $5 and $10` won't
typeset — pandoc's rule); escape a literal dollar inside math with `\$`.

## Code blocks in the Studio

```bash
npm i @sanity/code-input
```

```ts
// sanity.config.ts
import { codeInput } from '@sanity/code-input';
export default defineConfig({ plugins: [codeInput(), /* ... */] });
```

The site already renders `code` blocks (`PortableTextCode.svelte`), so this
plugin is purely about making them *editable* with a language picker and a
proper editor instead of raw JSON.

## What lives where

| Atom | Sanity (Studio) | Markdown (repo) |
| --- | --- | --- |
| Headings, lists, quotes, links, marks | ✅ | ✅ |
| Images (hotspot crops) | ✅ | ✅ (static files) |
| Code blocks | ✅ plain listings | ✅ + Shiki colors |
| LaTeX / math | ✅ KaTeX at request time (`math` blocks + inline `$...$`) | ✅ KaTeX at build time |
| Tables | ✗ (needs a plugin) | ✅ |

Table-heavy notes: write them as markdown. Travel/quick notes from anywhere
— math included: Studio. Both land in the same feed, same design.

## Seeding the reference post

```bash
SANITY_WRITE_TOKEN=sk... bun scripts/seed-sanity-anatomy.ts
```

Then delete `src/lib/posts/content/anatomy-of-a-note.md` and rebuild — the
CMS version takes over the same slug with zero visual change.
