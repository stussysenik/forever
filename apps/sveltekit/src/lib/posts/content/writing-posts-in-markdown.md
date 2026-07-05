---
title: Writing posts in markdown, right in the repo
publishedAt: '2026-06-13'
excerpt: This post is a plain .md file compiled at build time — yet it's styled identically to every Sanity post, because both flow through one shared layout.
tags:
  - meta
  - sveltekit
draft: true
---

This post doesn't live in Sanity. It's a markdown file at
`src/lib/posts/content/writing-posts-in-markdown.md`, compiled by **mdsvex**
into a Svelte component at build time and statically prerendered — true SSG,
zero runtime fetches.

## How the hybrid feed works

Both sources are normalized into one `BlogPostMeta` shape inside the `/blog`
server load, then rendered through the same `PostLayout` component:

```ts
// src/routes/blog/+page.server.ts (essence)
const posts = [...markdownPostMetas(), ...sanityMetas]
	.sort((a, b) => +new Date(b.publishedAt) - +new Date(a.publishedAt));
```

The design system can't drift between the two, because there is only one set
of prose styles to drift from.

## When to use which

- **Markdown** — technical posts with code blocks, diagrams, anything you
  want reviewed in a pull request.
- **Sanity** — writing from anywhere via the Studio, image-heavy posts.

> Same card on the index, same header, same typography. A reader can't tell —
> and that's the point.

To publish another one of these, drop a `.md` file with `title` and
`publishedAt` frontmatter into `src/lib/posts/content/` and rebuild.
