# Design: TOC full-width fix · nav reorg · hide gifts · experimental motion layer

Date: 2026-06-05
Branch: deploy/vercel-cutover
Status: approved (pending spec review)

## Context

A single change set with four parts, three of them small regressions/IA cleanups and one
new experimental feature:

- **A — TOC + full-width regression.** A recent commit (`1c72ce0`, "mobile-safe TOC")
  introduced an `xl:pr-64` gutter on the home content and a fixed right-rail TOC. The gutter
  shrinks the content (no longer full-width) *and* the TOC floats at the viewport edge — so
  the TOC both reserves layout space and overlaps, and reads as "not showing." The user wants
  full-width content with the TOC as a true overlay on top that never competes for space.
- **B — Nav reorg.** `photos` and `books` should be grouped under `likes` in the navigation
  (the intended information architecture), not standalone top-level links.
- **C — Hide /gifts.** `/gifts` should be hidden from the nav by default, behind a flag.
- **D — Experimental motion layer.** A feature-flagged GSAP motion layer using one consistent
  stepped ("staircase") easing, applied sparingly. **The flag is explicitly temporary — an
  experiment.** It defaults ON for now so it can be evaluated live, but all motion code is
  isolated so it can be deleted in one pass.

```mermaid
mindmap
  root((Change set))
    A · TOC + full width
      remove xl:pr-64 gutter
      TOC stays fixed centered overlay
        z-30 under header z-1000
        translucent + blur, full-width content beneath
      fix border-color → border-border
      support nested sub-entries
      verify not-showing cause in browser
    B · Nav reorg
      header likes becomes a group
        disclosure reveals photos + books
        reuse social-dropdown pattern
        drop standalone photos/books links
      mirror nesting in home TOC
    C · Hide gifts
      layoutConfig.showGifts = false
      filter /gifts from header nav
      route still reachable by URL
    D · Motion layer (experimental, temporary)
      motion.ts · one stepped ease + guard
      layoutConfig.motionFx (default ON, temporary)
        + ?fx=1/0 + localStorage override
        + prefers-reduced-motion forces off
      targets · external-link flicker + TOC indicator
```

## Part A — TOC + full-width fix

**Files:** `src/routes/+page.svelte`, `src/lib/components/TableOfContents.svelte`

1. Remove `xl:pr-64` from the home content wrapper (`+page.svelte:58`) so the content column
   reclaims full width. Content no longer reserves a right gutter for the TOC.
2. `TableOfContents.svelte` stays a `fixed`, vertically-centered (`top-1/2 -translate-y-1/2`)
   overlay. Because the gutter is gone, it now overlays full-width content. It keeps its
   translucent treatment (`bg-surface/85` + `backdrop-blur` + `opacity-60` → `100` on hover)
   so text reads through it.
3. **Layering:** the header is `z-index: 1000` (`ShellHeader.svelte:64`). The TOC's `z-30`
   sits above page content and below the header/command-palette — correct: "on top" of
   content without covering global chrome. No change needed unless verification shows
   otherwise.
4. Fix the dead utility `border-color` → `border-border` (the theme color is named `border`
   in `uno.config.ts`), so the TOC outline actually renders.
5. Add indentation support for nested entries (see Part B) — sub-entries render with extra
   left padding under their parent.
6. **Verify the "not showing" cause live.** Most likely the `xl` (1280px) hide threshold
   combined with the gutter made it feel absent. Confirm in the browser at multiple widths;
   only adjust the breakpoint if verification proves it's the culprit. Do not blind-change it.

## Part B — Nav reorg: photos + books under likes

**Files:** `src/lib/components/ShellHeader.svelte`, `src/routes/+page.svelte` (TOC sections),
`src/lib/components/TableOfContents.svelte` (nested rendering)

1. Restructure the header `nav` array so `likes` is a group with children
   `photos` → `/photography` and `books` → `/books`. Render `likes` as a link plus a small
   disclosure that reveals the two children, reusing the existing social-dropdown
   pattern (`socialExpanded` toggle + `.shell-social-drop` styles) for consistency.
2. Remove the standalone top-level `photos` and `books` links. The `/photography` and
   `/books` routes are unchanged and reached via the likes group.
3. Mirror the nesting in the home TOC: the `sections` list marks `photos` and `books` as
   children of `likes`; the TOC renders them indented under the `likes` entry. Scroll-spy
   continues to observe each section id independently (the section ids on the home page are
   unchanged), so highlighting still works per sub-section.
4. Home section markup keeps its existing section ids; ordering may be adjusted so `photos`
   and `books` sit adjacent to `likes` to match the nested TOC. No section content is removed.

## Part C — Hide /gifts by default

**Files:** `src/lib/data/layout-config.ts`, `src/lib/components/ShellHeader.svelte`

1. Add `showGifts: false` to `layoutConfig`.
2. Filter the `/gifts` entry out of the header nav when `!layoutConfig.showGifts`.
3. The `/gifts` route is not guarded — it still resolves by direct URL. Only the nav link is
   removed. (Per user choice: "Flag, unlink from nav".)

## Part D — Experimental motion layer (feature-flagged, default ON, temporary)

**Files (new):** `src/lib/utils/motion.ts`
**Files (edit):** `src/lib/data/layout-config.ts`, `src/lib/components/TableOfContents.svelte`,
and a site-wide external-link hook (delegated handler in `src/routes/+layout.svelte`).

### Flag semantics

`motionEnabled()` resolves, in order:
1. `prefers-reduced-motion: reduce` → **always disabled** (hard override, accessibility).
2. URL override: `?fx=1` enables, `?fx=0` disables; the choice is persisted to `localStorage`
   (`fx` key) so it survives navigation.
3. Persisted `localStorage` value, if present.
4. Default: `layoutConfig.motionFx` — **set to `true` for now** (live experiment).

### One easing, reused

`motion.ts` exports a single stepped easing constant (GSAP `steps()`-style) used by every
animation, so motion is consistent everywhere. It also exports the small helpers the two
call-sites need.

### Targets (deliberately minimal)

1. **External-link exit flicker.** A delegated click handler on off-site links
   (`a[target="_blank"]` / external `href`) plays a brief stepped opacity/flicker on the
   clicked link, then lets navigation proceed (non-blocking; new-tab links open normally
   while the flicker ticks on the existing link). Visible on: home works rows, header `@`
   social dropdown, `/likes` external links, footer socials.
2. **TOC active-indicator snap.** The active TOC entry's highlight transitions with the same
   stepped ease (vs. the current CSS transition), so in-page nav feels digital. Home only.

Hover micro-fx and section scroll-reveals are intentionally **out of scope** for now
("not too much"); the centralized easing + guard make them trivial to add later.

### Temporary / removability requirement

The flag is an experiment and will be removed. To make deletion a clean one-pass operation:
- `motion.ts` carries a top-of-file `EXPERIMENTAL — temporary, remove after experiment` banner.
- The `motionFx` flag in `layout-config.ts` carries the same comment.
- All motion behavior lives in `motion.ts`; call-sites are thin (one guarded call each) so
  removing the feature = delete `motion.ts`, delete the flag, delete ~2 call-site lines.

## Verification

- Run the dev server; drive Chrome via the devtools MCP.
- Confirm: (1) home content is full-width and the TOC overlays without stealing space and is
  visible; (2) header `likes` group reveals photos + books and the standalone links are gone;
  (3) `/gifts` is absent from the nav but reachable by URL; (4) with `?fx=1`, the TOC indicator
  steps on scroll and an external link flickers on click; (5) with `prefers-reduced-motion`,
  no motion runs.
- Screenshot/record the motion targets so the user can see them running before merge.

## Out of scope

- Populating the `/likes` page body (films/books/music — currently commented out).
- Guarding the `/gifts` route (only the nav link is removed).
- Hover micro-fx, full-screen exit wipes, section scroll-reveals.
- Any refactor not required by the four parts above.
