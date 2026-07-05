# works-lab — EXPERIMENTAL prototypes

Design exploration for **OpenSpec change 001-works-interaction-prototypes**: how a
`/works` grid card opens its artist statement. **None of this is used by the canonical
`/works` page.** It exists so we can compare interaction patterns and pick a winner.

> Anything in here is archived-by-default and clearly labeled. If it ever looks like
> junk, that's a bug — fix the labeling or delete it.

## What's here

Shared (write-once, reused by every prototype):
- `WorksGrid.svelte` — the reusable grid (live-iframe thumbnails for embeddable apps,
  a no-auth placeholder for gated ones). Emits `onselect(work, rect)` or renders `<a>`
  links via `hrefFor`.
- `WorkDetailPanes.svelte` — the live-site + statement panes (the detail UI).
- `MorphView.svelte` — the morph overlay (bottom|left rail). Used by morph-* routes.
- `LightboxView.svelte` — grid + centred overlay. Used by the lightbox route.
- `InlineExpandView.svelte` — accordion grid (its own card markup, kept visually
  identical to `WorksGrid` so prototypes compare like-for-like).

Routes (prototypes), under `src/routes/works/lab/`:
- `/works/lab` — index with the EXPERIMENTAL banner and links below.
- `/works/lab/morph-bottom` — grid card morphs to full-viewport master/detail, **bottom** rail. (LEAD)
- `/works/lab/morph-left` — same morph, **left** rail. (LEAD)
- `/works/lab/lightbox` — overlay over the dimmed grid; Esc / click-out closes. (built)
- `/works/lab/inline-expand` — accordion in the grid; one open at a time. (built)
- `/works/lab/detail-route` + `/works/lab/detail-route/[slug]` — href detail page, shareable URL. (built)

Statements/data: `src/lib/data/works.ts` (shared with whatever wins).

## Not linked from nav

These routes are intentionally absent from the main nav and command palette. Reach them
by typing the URL.

## Deleting the lab in one pass

When a winner is promoted to canonical `/works`:
1. `rm -rf src/lib/components/works-lab/`
2. `rm -rf src/routes/works/lab/`
3. Move `openspec/changes/001-works-interaction-prototypes/` → `openspec/archive/`.

Nothing else imports these files, so removal is clean.
