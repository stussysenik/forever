---
title: 'Anatomy of a note: every atomic piece, in one post'
publishedAt: '2026-06-12'
excerpt: The reference post — every typographic atom and long-form reading feature this blog supports, from headings and pull quotes to the table of contents, reading progress, and share tools.
tags:
  - meta
  - design-system
  - reference
draft: true
---

This is the reference note. Every atomic piece the blog can render appears
in it at least once — so it doubles as a visual regression page: if a future
change breaks a style, it breaks visibly here first. It is also deliberately
long, because the long-form apparatus (the table of contents on the right,
the reading progress bar up top, the scroll-spy highlighting) only proves
itself on posts with real length.

A note like this exists in both pipelines. The body you are reading is
markdown; the same document ships as a Sanity import so the CMS version can
take over without the design changing by a single pixel.

## Text atoms

The paragraph is the workhorse. It sets at the small body size with a 1.7
line height, optimized for the 48rem measure of this column. Emphasis comes
in three weights: **strong for load-bearing claims**, *italics for tone and
titles*, and `inline code` for identifiers like `BlogPostMeta` or
`src/lib/posts/content/`.

Links are accent-colored and underlined, like this one to the
[now page](/now), or external ones like [Are.na](https://www.are.na). The
underline offset keeps descenders readable.

### The pull quote

Substack calls it a pull quote; HTML calls it a blockquote. Either way it is
the breathing room of a long essay:

> Design systems don't prevent drift by policing it. They prevent drift by
> making there be exactly one place the style could come from.

### Lists, ordered and not

Unordered, for unranked collections:

- atomic notes over essays
- tokens over hex codes
- one layout over two near-identical ones

Ordered, for sequences that earn their numbers:

1. Write the markdown file or the Studio draft.
2. The build merges both feeds and sorts by date.
3. The reader never learns which one you chose.

## Code

Inline code handles identifiers; fenced blocks handle real listings, with
Shiki highlighting at build time — zero client-side JS:

```ts
// The whole hybrid feed, in essence.
const posts = [...markdownPostMetas(), ...sanityMetas].sort(
	(a, b) => +new Date(b.publishedAt) - +new Date(a.publishedAt)
);
```

```bash
# Publishing a markdown note is one file + one rebuild:
echo "---\ntitle: Untitled\npublishedAt: '2026-06-13'\n---" > src/lib/posts/content/untitled.md
bun run build
```

## Math

LaTeX renders at build time via KaTeX — no client-side JS, just CSS. Inline
math sits in the text flow, like Euler's identity $e^{i\pi} + 1 = 0$ or a
quick derivative $\frac{d}{dx} x^n = n x^{n-1}$, while display math gets its
own line:

$$
\int_0^1 x^2 \, dx = \frac{1}{3}
$$

$$
\mathbf{v}_{\text{out}} = \sum_{i=0}^{n} w_i \cdot \mathbf{v}_i
$$

## Structure atoms

### Tables

| Atom | Source of truth | Theme-aware |
| --- | --- | --- |
| Headings | PostLayout prose styles | yes |
| Tags | `--color-accent-subtle` token | yes |
| Code blocks | Shiki, build time | dark theme |

### The divider

When a section ends but a heading would be too loud:

---

That horizontal rule above is the same token-driven hairline used by the
post header and footer.

### Images

Images get a rounded hairline frame and never overflow the measure:

![A screenshot of the portfolio home page](/screenshots/home.png)

## The long-form apparatus

Everything in this section is chrome, not content — the parts a reader uses
without reading them.

### Table of contents

On wide screens, the outline of this very post is floating to the right,
scroll-spying as you read. Under 1200px it collapses into the CONTENTS pill
at the bottom-right. It is built from the rendered headings after mount, so
it works identically for markdown and Sanity bodies.

### Reading progress

The 2px accent line pinned to the very top of the viewport is the reading
progress bar. It is a pure `transform: scaleX()` — compositor-only, no
layout work, no scroll jank.

### Share, adjacent posts, subscribe

Below this post you'll find the share row (copy link, X, email), the
older/newer navigation that keeps the feed walkable in both directions, and
the subscribe box pointing at the RSS and JSON feeds.

## Why one reference post

A design system survives on proof, not promises. Components drift when no
page exercises them; this page exercises all of them, every build. If the
markdown pipeline and the Sanity pipeline ever disagree, this post — which
exists in both — is where the disagreement becomes a screenshot.
