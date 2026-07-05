---
route: now
title: Now
description: What I'm focused on right now
---

<script>
  import { nowLine } from '$lib/data/now';
</script>

<svelte:head>

<title>Now — Stüssy Senik</title>
<meta name="description" content="What I'm focused on right now" />
</svelte:head>

{nowLine}

<!--
Longer-form /now content goes here when it's ready — drafted locally in
drafts/ (gitignored). Until then the page carries only the one-liner above,
which is shared with the home page and the terminal via $lib/data/now.

# Get to know me in 10 minutes

# Get to know me in 3 sentences
-->

<div class="text-xs text-text-muted font-mono mt-8">
  (This is a <a href="https://nownownow.com/about" class="underline decoration-dotted">/now page</a>)
</div>
