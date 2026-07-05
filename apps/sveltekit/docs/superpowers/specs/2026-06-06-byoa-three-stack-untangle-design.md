# BYOA — Three-Stack Untangle + Next.js Demo on Portfolio

**Date:** 2026-06-06
**Status:** Draft for review
**Author:** Claude (with stussysenik)

## Context & Problem

"BYOA" (Build Your Own Algorithm) / "curate-your-own-network" is a mymind-style
visual knowledge manager. Over time it was implemented in **three different
stacks**, but they live across **two confusingly-named repos**, and the live
demo on the portfolio `/works` page is not usable by outsiders (HR) because it
redirects to `/login`.

### Established facts (verified from git history + live probes)

| Repo (today) | Real stack | Latest commit | Notes |
|---|---|---|---|
| `stussysenik/mymind-clone-web` | **Next.js 16** | `88730a0` (2026-03-31) | The "April 1" version. Live on `curate-your-own-network.stussysenik.com` (Vercel), redirects to `/login`. Never Laravel, never Redwood. |
| `stussysenik/redwood-mymind-clone-web` | **Laravel 13** (Inertia/React) | `9e93a21` (2026-06-04) | Mis-named. Was genuinely RedwoodJS 2026-03-22 → 2026-05-24, then rewritten to Laravel at `6e2bc6c`. |
| `stussysenik/Perplexica` | RedwoodJS + Phoenix | current | Separate project (FYOA search). Out of scope. |

### Key complication

The guest/demo feature (the thing that makes the app HR-tryable and
iframe-embeddable) exists **only on the `feat/guest-mode` branch** of
`mymind-clone-web`, which `main` never merged. The two branches **diverged at
the Jan-10 merge-base** into two different dev lines:

- `origin/main@88730a0` (Apr 1): local-LLM (Gemma3), PWA offline, 7-category
  tagging — **but no guest mode** → outsiders hit `/login`.
- `feat/guest-mode` (Mar 16): the CRE-6 enrichment platform (~433 files) **plus**
  the guest feature — **but missing** the Mar-22 PWA/local-LLM work.

Therefore we must **cherry-pick only the small, self-contained guest feature**
onto the April-1 `main`. We must **not** merge the whole branch (that would drag
in an entire divergent platform).

The guest feature is contained in 4 touch-points (confirmed):
- `apps/web/lib/guest-cookie.ts` — `GUEST_COOKIE = 'mm_guest'` + cookie options
  (`SameSite=None; Secure` so it survives the cross-origin portfolio iframe).
- `apps/web/app/guest/route.ts` — `/guest` entry route that sets the cookie.
- `apps/web/middleware.ts` — guest detection, read-only demo interior, dynamic
  CSP `frame-ancestors https://stussysenik.com` for guests (else `'none'`).
- `vercel.json` — removal of the static `X-Frame-Options: DENY` (which would
  otherwise override the per-request CSP).

## Goal

1. Untangle into **three clearly stack-named private repos**, all of the same
   project, so it's obvious which stack is which.
2. Make the **Next.js** version a working, HR-tryable, iframe-embeddable demo.
3. Show that Next.js demo live on the SvelteKit portfolio `/works` page.

## Architecture

```mermaid
flowchart LR
    subgraph SRC["Sources (today)"]
        M["mymind-clone-web<br/>Next.js main@88730a0"]
        GM["mymind-clone-web<br/>feat/guest-mode (Mar 16)"]
        R["redwood-mymind-clone-web<br/>main = Laravel (Jun 4)"]
    end
    subgraph OUT["Target: 3 private repos"]
        N["byoa-nextjs"]
        L["byoa-laravel"]
        RW["byoa-redwood"]
    end
    M -->|rename in place + private| N
    GM -.->|cherry-pick guest feature only| N
    R -->|rename in place + private| L
    R -->|new repo from @7e7f0c6| RW
    N -->|Vercel deploy, /guest entry| P["sveltekit-portfolio /works tile (live iframe)"]
```

## Detailed Design

### Repo 1 — `byoa-nextjs` (the working demo; priority)

- **Source & creation:** rename `stussysenik/mymind-clone-web` → `byoa-nextjs`
  (GitHub keeps redirects), set visibility **private**. `main` is already at the
  April-1 tip `88730a0`, so no history surgery needed.
- **Guest integration:** on a feature branch, cherry-pick the 4-file guest
  feature from `feat/guest-mode` onto `main`. Reconcile the single `middleware.ts`
  overlap so it keeps **both** main's PWA `sw.js`/manifest exclusion **and** the
  guest detection + dynamic CSP. Merge to `main`.
- **Demo access model:** `/guest` sets the `mm_guest` cookie → user lands in a
  **read-only demo interior**. All mutating API routes still require a real
  Supabase user (return 401), so the demo cannot alter real data. 24h preview
  session.
- **Demo content curation (impression-critical):** the guest interior must show
  a hand-picked subset of the **richest** cards — never sparse/empty/broken
  ones — to make a strong first impression. A card qualifies for the demo only
  if it meets the **full media-richness bar**:
  - has working downloaded media (no broken thumbnails); prefer multi-image
    **carousels** (e.g. Instagram sidecars) over single images;
  - spans a **variety of platforms** (Instagram, Twitter/X, Letterboxd, Reddit,
    Perplexity, etc.) for visual diversity;
  - has complete **AI enrichment** — 7-category tags + a summary + title;
  - renders cleanly in the grid (correct aspect, no layout shift).
  Selection: curate a fixed allowlist of the top ~12–24 cards meeting the bar
  (either a seeded demo workspace or a `guest`-scoped read of an allowlisted card
  set), pinned so the demo is deterministic and always looks full.
- **Acceptance:** `GET /guest` → 200, sets cookie, no `/login` redirect; response
  carries `Content-Security-Policy: frame-ancestors https://stussysenik.com 'self'`
  and **no** `X-Frame-Options`. A logged-out visit to a normal route still
  redirects to `/login` (security preserved). The `/guest` grid renders the
  curated rich-card set in full (no empty state, no broken media).

### Repo 2 — `byoa-laravel` (active line; preserve only)

- **Source & creation:** rename `stussysenik/redwood-mymind-clone-web` →
  `byoa-laravel`, set **private**. No code changes — it is already Laravel 13.
- **Acceptance:** repo name reflects stack; history intact; GitHub redirect from
  old name works.

### Repo 3 — `byoa-redwood` (recover the genuine RedwoodJS version)

- **Source & creation:** create a **new private** repo `byoa-redwood`. Populate
  it from `redwood-mymind-clone-web@7e7f0c6` (2026-05-18) — the last functional
  commit before the Laravel scaffold `6e2bc6c` (2026-05-24). It already carries
  the Apr-4 "BYOA" rebrand (`357cd39`).
- **History choice:** push the history truncated at `7e7f0c6` (a faithful
  RedwoodJS repo) — i.e., a branch reset to that commit pushed to the new origin.
- **Acceptance:** `redwood.toml` present; app is RedwoodJS; builds/installs
  resolve (smoke-level only — no deploy required).

### Deployment (Next.js only)

- Keep the existing Vercel project that serves
  `curate-your-own-network.stussysenik.com`; ensure it stays linked after the
  repo rename + private flip (Vercel GitHub App has private-repo access; re-link
  if the rename breaks the connection). Preserve the custom domain mapping.
- Trigger a production deploy of the new `byoa-nextjs` `main` (guest-mode
  included). Env vars unchanged (Supabase URL/anon key already set on the
  project).
- **Verify against live:** `curl -I https://curate-your-own-network.stussysenik.com/guest`
  → 200 + correct CSP, no `X-Frame-Options: DENY`.

### Portfolio `/works` wiring (sveltekit-portfolio-forever)

- The BYOA tile in `src/routes/works/+page.svelte` currently uses a **static
  preview screenshot** (`/previews/curate-your-own-network.png`) because the
  live app blocked framing.
- Switch it to a **live iframe** of the `/guest` entry:
  `https://curate-your-own-network.stussysenik.com/guest`, matching the iframe
  pattern used by the other live tiles (`sandbox`, lazy-load, "Visit →" overlay).
- Keep the static-preview fallback shimmer for load.

## Risks & Mitigations

- **Vercel link breaks on rename/private flip** → verify deploy + domain after
  rename; re-link via dashboard/CLI if needed. (Vercel CLI not yet installed;
  install `vercel` or use the dashboard with the now-active login.)
- **`middleware.ts` cherry-pick conflict** with main's PWA change → resolve by
  hand, preserve both behaviors; covered by the acceptance curl checks.
- **Guest demo data** → must seed a sample demo workspace readable without a
  Supabase user; confirm what the `/guest` interior reads and seed accordingly.
- **Renaming the live repo** is the highest-risk step; do it when ready to
  immediately verify the deploy, not speculatively.

## Out of Scope

- Perplexica (separate, already current).
- Porting code between stacks; deploying the Laravel or Redwood versions
  (preserve + name only — only Next.js is deployed for HR).
- Consolidating Laravel back into the old `mymind-clone-web` name.

## Acceptance Criteria (rollup)

1. Three private repos exist, named `byoa-nextjs`, `byoa-laravel`, `byoa-redwood`,
   each the correct stack.
2. `byoa-nextjs` `main` contains the April-1 features **and** working guest mode.
3. `curate-your-own-network.stussysenik.com/guest` is reachable (200), framable by
   the portfolio, and does not redirect to `/login`; normal routes still gate.
   The demo shows the curated, media-rich card set (carousels, varied platforms,
   full enrichment) — no empty/broken cards.
4. The portfolio `/works` BYOA tile shows the live `/guest` demo in an iframe.
5. `byoa-redwood` is the recovered RedwoodJS state at `7e7f0c6`.
