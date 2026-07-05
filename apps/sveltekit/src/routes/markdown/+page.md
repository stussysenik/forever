---
route: markdown
title: Markdown Content Example
description: Demonstrating .md content pages with mdsvex
---

<svelte:head>
	<title>Markdown Content Example — Stüssy Senik</title>
	<meta name="description" content="Demonstrating .md content pages with mdsvex" />
</svelte:head>

<script>
  import AsciiDonut from '$lib/components/AsciiDonut.svelte';
</script>

## Hello from Markdown

This page is written entirely in `.md` format, processed by **mdsvex**.

You can write:

- **Bold** and *italic* text
- `inline code` and code blocks
- Tables, lists, and more

### Code Block with Shiki

```typescript
function greet(name: string): string {
  return 'Hello, ' + name + '!';
}

const message = greet('World');
console.log(message);
```

### Embedded Svelte Component

<AsciiDonut />

### Frontmatter

The frontmatter block at the top provides metadata like `route`, `title`, and `description`. The `route` field declares the URL slug where this page lives, while `title` and `description` are used in `<svelte:head>` for SEO.

---

<div class="text-xs text-text-muted font-mono">
  This is a static .md page rendered via mdsvex
</div>
