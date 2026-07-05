# BYOA Guest-Demo Stabilization (Phase 1) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make the BYOA / curate-your-own-network Next.js app HR-tryable — land outside visitors in a read-only, media-rich guest demo embeddable in the portfolio `/works` — without renaming repos (deferred to Phase 2).

**Architecture:** Start from the April-1 `main` of `stussysenik/mymind-clone-web` (`88730a0`), add a small, self-contained guest feature (cookie + `/guest` entry + middleware framing + a `getDemoCards()` read fallback), curate `demo-data.ts` to a media-rich set, deploy to the existing Vercel project, and switch the portfolio `/works` BYOA tile from a static screenshot to a live `…/guest` iframe. All mutating API routes already require a Supabase user (401), so guests are read-only by construction.

**Tech Stack:** Next.js 16 (App Router, server components), Supabase (`@supabase/ssr`), Bun, Vercel; portfolio is SvelteKit.

**Repos / working dirs:**
- App: `/Users/senik/Desktop/mymind-clone-web` (origin `stussysenik/mymind-clone-web`)
- Portfolio: `/Users/senik/Desktop/sveltekit-portfolio-forever` (this repo)

**Critical pre-state (verified 2026-06-06):** the guest-mode code exists ONLY in the local working tree of `mymind-clone-web` (branch `feat/guest-mode`): `lib/guest.ts`, `lib/guest-cookie.ts`, `app/guest/route.ts`, plus uncommitted edits to `middleware.ts`, `app/page.tsx`, `components/CardGrid.tsx`. It is committed nowhere on GitHub and at risk. Task 1 preserves it first.

---

## File Structure

| File | Responsibility | Action |
|---|---|---|
| `apps/web/lib/guest-cookie.ts` | Edge-safe cookie name + options (no `next/headers`) | Create |
| `apps/web/lib/guest.ts` | Server-only `isGuest()` (reads `next/headers`) | Create |
| `apps/web/app/guest/route.ts` | `GET /guest` sets cookie, redirects to `/` | Create |
| `apps/web/middleware.ts` | Guest detection + dynamic frame-ancestors CSP; keeps silent-refresh + sw.js matcher | Modify |
| `apps/web/app/page.tsx` | Guest banner | Modify |
| `apps/web/components/CardGrid.tsx` | `getDemoCards()` fallback for guests | Modify |
| `apps/web/lib/demo-data.ts` | Curated media-rich demo cards | Modify (curate) |
| `sveltekit-portfolio-forever/src/routes/works/+page.svelte` | BYOA tile → live `/guest` iframe | Modify |

---

## Task 1: Preserve the at-risk uncommitted guest work

**Files:** none created — git only, in `/Users/senik/Desktop/mymind-clone-web`.

- [ ] **Step 1: Inspect what's uncommitted**

Run:
```bash
cd /Users/senik/Desktop/mymind-clone-web
git status --short
git rev-parse --abbrev-ref HEAD   # expect: feat/guest-mode
```
Expected: modified `apps/web/middleware.ts`, `apps/web/app/page.tsx`, `apps/web/components/CardGrid.tsx`; untracked `apps/web/lib/guest.ts`, `apps/web/lib/guest-cookie.ts`, `apps/web/app/guest/route.ts`.

- [ ] **Step 2: Snapshot the guest work onto a dedicated branch and push**

```bash
cd /Users/senik/Desktop/mymind-clone-web
git checkout -b wip/guest-mode-snapshot
git add apps/web/lib/guest.ts apps/web/lib/guest-cookie.ts apps/web/app/guest/route.ts \
        apps/web/middleware.ts apps/web/app/page.tsx apps/web/components/CardGrid.tsx
git commit -m "chore(guest): snapshot uncommitted guest-mode work before integration

Co-Authored-By: Claude Opus 4.8 (1M context) <noreply@anthropic.com>"
git push -u origin wip/guest-mode-snapshot
```
Expected: branch pushed; `git status` clean for those paths.

- [ ] **Step 3: Verify the snapshot exists on GitHub**

Run: `gh api repos/stussysenik/mymind-clone-web/commits/wip/guest-mode-snapshot --jq '.sha'`
Expected: a sha is printed (work is now safe).

---

## Task 2: Create the integration branch off April-1 main

**Files:** none — git only.

- [ ] **Step 1: Fetch and branch off the April-1 main**

```bash
cd /Users/senik/Desktop/mymind-clone-web
git fetch origin
git checkout -b stabilize/guest-demo origin/main
git log -1 --oneline   # expect 88730a0 docs: embed demo GIF in README
```
Expected: HEAD at `88730a0`; working tree clean (guest files gone — they live on the snapshot branch now).

---

## Task 3: Add `lib/guest-cookie.ts`

**Files:** Create `apps/web/lib/guest-cookie.ts`

- [ ] **Step 1: Create the file**

```ts
/**
 * MyMind Clone - Guest Cookie (shared constants)
 *
 * Pure, dependency-free guest-cookie definitions so they can be imported from
 * BOTH middleware (edge runtime — must not import `next/headers`) and server
 * components / route handlers.
 *
 * @fileoverview Guest-mode cookie name + options (no runtime imports)
 */

/** Cookie name marking a read-only guest session. */
export const GUEST_COOKIE = 'mm_guest';

/**
 * Cookie options for the guest marker.
 *
 * `SameSite=None; Secure` (in production) is required so the cookie is sent
 * inside the cross-origin iframe on stussysenik.com. In local dev we fall back
 * to `Lax` because browsers reject `SameSite=None` without HTTPS.
 */
export function guestCookieOptions() {
        const isProd = process.env.NODE_ENV === 'production';
        return {
                path: '/',
                httpOnly: true,
                sameSite: (isProd ? 'none' : 'lax') as 'none' | 'lax',
                secure: isProd,
                maxAge: 60 * 60 * 24, // 24h preview session
        };
}
```

- [ ] **Step 2: Typecheck**

Run: `cd /Users/senik/Desktop/mymind-clone-web/apps/web && bunx tsc --noEmit -p tsconfig.json 2>&1 | head`
Expected: no error referencing `guest-cookie.ts`.

- [ ] **Step 3: Commit**

```bash
git add apps/web/lib/guest-cookie.ts
git commit -m "feat(guest): add edge-safe guest cookie constants"
```

---

## Task 4: Add `lib/guest.ts`

**Files:** Create `apps/web/lib/guest.ts`

- [ ] **Step 1: Create the file**

```ts
/**
 * MyMind Clone - Guest Mode (server detection)
 *
 * Read-only guest mode lets anonymous visitors (e.g. the portfolio iframe at
 * stussysenik.com/works) try the app's interior over a curated demo library,
 * without an account and without ever touching real user data.
 *
 * A guest is identified by the `mm_guest` cookie (set by GET /guest). Guests
 * have no Supabase session, so every mutating API route — which all require
 * `getUser()` — already rejects them with 401. Guest mode only changes READ
 * paths to fall back to demo data instead of an empty/401 result.
 *
 * @fileoverview Guest-mode server-side detection helper
 */

import { cookies } from 'next/headers';
import { GUEST_COOKIE } from './guest-cookie';

export { GUEST_COOKIE, guestCookieOptions } from './guest-cookie';

/**
 * True when the current request is a read-only guest (server-side only).
 */
export async function isGuest(): Promise<boolean> {
        const cookieStore = await cookies();
        return cookieStore.get(GUEST_COOKIE)?.value === '1';
}
```

- [ ] **Step 2: Commit**

```bash
git add apps/web/lib/guest.ts
git commit -m "feat(guest): add server-side isGuest() helper"
```

---

## Task 5: Add `app/guest/route.ts`

**Files:** Create `apps/web/app/guest/route.ts`

- [ ] **Step 1: Create the file**

```ts
/**
 * MyMind Clone - Guest Entry
 *
 * GET /guest starts a read-only guest session: it sets the `mm_guest` cookie
 * and redirects to the home grid. The portfolio iframe points here so visitors
 * land directly in a populated demo interior instead of the login screen.
 *
 * @fileoverview Guest-mode entry point
 */

import { NextResponse } from 'next/server';
import { GUEST_COOKIE, guestCookieOptions } from '@/lib/guest-cookie';

export const dynamic = 'force-dynamic';

export function GET(request: Request) {
        const response = NextResponse.redirect(new URL('/', request.url));
        response.cookies.set(GUEST_COOKIE, '1', guestCookieOptions());
        return response;
}
```

- [ ] **Step 2: Commit**

```bash
git add apps/web/app/guest/route.ts
git commit -m "feat(guest): add /guest entry route"
```

---

## Task 6: Wire guest detection + framing into `middleware.ts`

**Files:** Modify `apps/web/middleware.ts` (replace entire file)

This merges the guest feature with main's silent-refresh + PWA `sw.js` matcher exclusion. Replace the whole file with:

- [ ] **Step 1: Replace `apps/web/middleware.ts`**

```ts
/**
 * MyMind Clone - Auth Middleware
 *
 * Next.js middleware for Supabase auth session refresh + read-only guest mode.
 *
 * @fileoverview Middleware for auth + guest framing
 */

import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';
import { GUEST_COOKIE } from '@/lib/guest-cookie';

export async function middleware(request: NextRequest) {
        const appVersion = process.env.VERCEL_GIT_COMMIT_SHA || 'dev';
        const isAuthRoute = request.nextUrl.pathname.startsWith('/login') ||
                request.nextUrl.pathname.startsWith('/signup');
        const isApiRoute = request.nextUrl.pathname.startsWith('/api');

        // Read-only guest session: marked by the cookie, or the /guest entry route
        // that is about to set it. Guests get the demo interior and may be framed
        // by the portfolio; everyone else is non-framable (anti-clickjacking).
        const isGuestRequest = request.cookies.get(GUEST_COOKIE)?.value === '1' ||
                request.nextUrl.pathname.startsWith('/guest');

        const finalizeResponse = (response: NextResponse): NextResponse => {
                response.headers.set('X-App-Version', appVersion);
                // Dynamic framing: only the guest preview may be embedded, and only by
                // the portfolio. A present X-Frame-Options would override this, so we
                // rely on CSP frame-ancestors and ensure no static X-Frame-Options is set.
                response.headers.set(
                        'Content-Security-Policy',
                        isGuestRequest
                                ? "frame-ancestors https://stussysenik.com 'self'"
                                : "frame-ancestors 'none'"
                );
                if (isApiRoute) {
                        response.headers.set('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
                        response.headers.set('Pragma', 'no-cache');
                        response.headers.set('Expires', '0');
                }
                return response;
        };

        let supabaseResponse = NextResponse.next({ request });

        const supabase = createServerClient(
                process.env.NEXT_PUBLIC_SUPABASE_URL!,
                process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
                {
                        cookies: {
                                getAll() {
                                        return request.cookies.getAll();
                                },
                                setAll(cookiesToSet) {
                                        cookiesToSet.forEach(({ name, value }) =>
                                                request.cookies.set(name, value)
                                        );
                                        supabaseResponse = NextResponse.next({ request });
                                        cookiesToSet.forEach(({ name, value, options }) =>
                                                supabaseResponse.cookies.set(name, value, {
                                                        ...options,
                                                        path: '/',
                                                        maxAge: 60 * 60 * 24 * 365,
                                                        sameSite: 'lax' as const,
                                                        secure: process.env.NODE_ENV === 'production',
                                                })
                                        );
                                },
                        },
                }
        );

        const { data: { user } } = await supabase.auth.getUser();

        // Allow API routes and auth routes without authentication
        if (isApiRoute || isAuthRoute) {
                return finalizeResponse(supabaseResponse);
        }

        // Redirect to login if not authenticated AND not a guest.
        // Real-but-stale sessions get a silent refresh first (mobile recovery).
        // SECURITY: every mutating API route still requires getUser() → 401, so a
        // guest can read the demo but never alters real data.
        if (!user && !isGuestRequest) {
                const { data: refreshData } = await supabase.auth.refreshSession();
                if (!refreshData.user) {
                        const url = request.nextUrl.clone();
                        url.pathname = '/login';
                        return finalizeResponse(NextResponse.redirect(url));
                }
        }

        return finalizeResponse(supabaseResponse);
}

export const config = {
        matcher: [
                /*
                 * Match all request paths except for static files
                 */
                '/((?!_next/static|_next/image|favicon.ico|sw\\.js|manifest\\.webmanifest|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
        ],
};
```

- [ ] **Step 2: Ensure no other layer forces X-Frame-Options: DENY**

Run:
```bash
cd /Users/senik/Desktop/mymind-clone-web
grep -rn -i "x-frame-options\|frameguard" apps/web/next.config.ts apps/web/vercel.json vercel.json 2>/dev/null
```
Expected: empty. If any line sets `X-Frame-Options`, remove that header entry (it would override the per-request CSP) and note it in the commit.

- [ ] **Step 3: Commit**

```bash
git add apps/web/middleware.ts
git commit -m "feat(guest): guest detection + dynamic frame-ancestors CSP in middleware"
```

---

## Task 7: Add the guest banner to `app/page.tsx`

**Files:** Modify `apps/web/app/page.tsx`

- [ ] **Step 1: Add the import** (after the existing `import { getBuildVersion } ...` line near the top):

```ts
import { isGuest } from '@/lib/guest';
```

- [ ] **Step 2: Compute guest flag** — inside `HomePage`, after the line `const mode = (params.view === 'archive' ...) ? params.view : 'default';`, add:

```ts
  const guest = await isGuest();
```

- [ ] **Step 3: Render the banner** — immediately inside the top-level wrapper `<div className="min-h-screen ...">`, before `<Header ... />`, add:

```tsx
      {/* Guest preview banner — read-only demo library; link breaks out of the iframe */}
      {guest && (
        <div className="w-full bg-[var(--accent-primary)] text-white text-center text-sm py-2 px-4">
          👀 Guest preview — a read-only demo library.{' '}
          <a href="/login" target="_top" className="underline font-medium">
            Sign in to build your own mind →
          </a>
        </div>
      )}
```

- [ ] **Step 4: Typecheck + commit**

Run: `cd /Users/senik/Desktop/mymind-clone-web/apps/web && bunx tsc --noEmit 2>&1 | grep -i page.tsx | head`
Expected: empty.
```bash
git add apps/web/app/page.tsx
git commit -m "feat(guest): read-only preview banner on home"
```

---

## Task 8: Add the guest read fallback to `components/CardGrid.tsx`

**Files:** Modify `apps/web/components/CardGrid.tsx`

On `main` the `!user` branch does not exist — the fetch block goes straight to a paginated fetch. Add the guest fallback.

- [ ] **Step 1: Add the import** (top of file, alongside the other `@/lib` imports):

```ts
import { isGuest } from '@/lib/guest';
```

- [ ] **Step 2: Replace the fetch block.** Find:

```ts
        if (isSupabaseConfigured()) {
                const user = await getUser();

                if (mode === 'archive') {
```
and change it to insert the `!user` guest branch first:
```ts
        if (isSupabaseConfigured()) {
                const user = await getUser();

                if (!user) {
                        // Read-only guest: curated demo library on the default view;
                        // archive/trash stay empty (a guest has nothing archived).
                        cards = mode === 'default' && (await isGuest()) ? getDemoCards() : [];
                } else if (mode === 'archive') {
```
Leave the remaining `else if (mode === 'trash')` / `else` (paginated fetch) branches unchanged.

- [ ] **Step 3: Typecheck + commit**

Run: `cd /Users/senik/Desktop/mymind-clone-web/apps/web && bunx tsc --noEmit 2>&1 | grep -i CardGrid | head`
Expected: empty.
```bash
git add apps/web/components/CardGrid.tsx
git commit -m "feat(guest): serve curated demo cards to read-only guests"
```

---

## Task 9: Curate `lib/demo-data.ts` to the media-richness bar

**Files:** Modify `apps/web/lib/demo-data.ts`

The current `DEMO_CARDS` use Unsplash placeholders and some `imageUrl: null` — they do NOT meet the bar. Replace with a curated set drawn from real saved cards. The Supabase `images` storage bucket is public-read, so real media URLs render in the iframe.

**Richness bar (each demo card must satisfy):** working `imageUrl`; ≥4 cards are carousels (`metadata.images.length > 1` and/or `metadata.isCarousel`); ≥5 distinct `metadata.platform` values across the set (instagram, twitter, letterboxd, reddit, youtube, perplexity, …); non-empty `tags`; a `metadata.summary`; total 12–24 cards.

- [ ] **Step 1: Export the richest real cards from production**

Run (uses the project's existing service-role key from the Vercel/local env; pulls candidates ordered by richness):
```bash
cd /Users/senik/Desktop/mymind-clone-web
node scripts/export-demo-candidates.mjs > /tmp/demo-candidates.json   # see Step 2 for the script
```

- [ ] **Step 2: Create `scripts/export-demo-candidates.mjs`** (one-off helper; not committed to app runtime):

```js
// Selects media-rich cards for the guest demo. Requires SUPABASE_URL +
// SUPABASE_SERVICE_ROLE_KEY in env (pull via `vercel env pull .env.local`).
import { createClient } from '@supabase/supabase-js';
const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);
const { data } = await db.from('cards').select('*')
  .is('deleted_at', null).is('archived_at', null)
  .not('image_url', 'is', null)
  .order('created_at', { ascending: false }).limit(400);
const rich = (data ?? []).filter(c =>
  c.image_url && Array.isArray(c.tags) && c.tags.length > 0 &&
  (c.metadata?.summary || c.metadata?.objects?.length)
);
// rank: carousels first, then platform variety
const seen = new Set(); const pick = [];
for (const c of rich.sort((a,b) => (b.metadata?.images?.length||0) - (a.metadata?.images?.length||0))) {
  const p = c.metadata?.platform || c.type;
  if (pick.length < 24) pick.push(c);
  seen.add(p);
}
console.log(JSON.stringify(pick, null, 2));
```

- [ ] **Step 3: Map candidates into `DEMO_CARDS`.** For each chosen row, emit a `Card` literal matching the existing shape (see file header), scrubbing any private/PII content and keeping `userId: DEMO_USER_ID`. Replace the entire `DEMO_CARDS` array body with the curated literals. Keep `DEMO_USER_ID` and `getDemoCards()` export unchanged.

- [ ] **Step 4: Verify the bar programmatically**

Run:
```bash
cd /Users/senik/Desktop/mymind-clone-web/apps/web
bunx tsx -e "import {DEMO_CARDS} from './lib/demo-data'; const c=DEMO_CARDS; const car=c.filter(x=>(x.metadata?.images?.length||0)>1||x.metadata?.isCarousel).length; const plat=new Set(c.map(x=>x.metadata?.platform||x.type)); console.log({count:c.length, carousels:car, platforms:[...plat]}); if(c.length<12||car<4||plat.size<5||c.some(x=>!x.imageUrl)) throw new Error('richness bar not met');"
```
Expected: `count ≥ 12`, `carousels ≥ 4`, `platforms ≥ 5`, no throw.

- [ ] **Step 5: Commit**

```bash
git add apps/web/lib/demo-data.ts
git commit -m "feat(guest): curate media-rich demo library for the showcase"
```

---

## Task 10: Local end-to-end verification

**Files:** none.

- [ ] **Step 1: Install + build**

```bash
cd /Users/senik/Desktop/mymind-clone-web
bun install
bun run build
```
Expected: build succeeds.

- [ ] **Step 2: Run and probe guest framing**

```bash
cd /Users/senik/Desktop/mymind-clone-web && bun run dev &   # serves apps/web on :3000
sleep 8
echo "--- /guest (should 307 to / and set mm_guest) ---"
curl -sI http://localhost:3000/guest | grep -iE "^HTTP|location|set-cookie"
echo "--- / as guest (cookie) → 200, CSP allows portfolio, no x-frame-options ---"
curl -sI --cookie "mm_guest=1" http://localhost:3000/ | grep -iE "^HTTP|content-security-policy|x-frame-options"
echo "--- / without cookie → 307 /login ---"
curl -sI http://localhost:3000/ | grep -iE "^HTTP|location"
```
Expected: `/guest` → 307 + `set-cookie: mm_guest=1`; `/` with cookie → 200 + `content-security-policy: frame-ancestors https://stussysenik.com 'self'` + **no** `x-frame-options`; `/` without cookie → 307 → `/login`.

- [ ] **Step 3: Visual check (optional but recommended)** — open `http://localhost:3000/guest` in a browser; confirm a full grid of media-rich cards (carousels, varied platforms), banner visible, no empty/broken tiles. Stop dev server when done.

---

## Task 11: Merge to main and deploy to Vercel (production)

**Files:** none.

- [ ] **Step 1: Merge the stabilization branch to main**

```bash
cd /Users/senik/Desktop/mymind-clone-web
git checkout main && git merge --no-ff stabilize/guest-demo -m "feat(guest): read-only media-rich demo, framable by portfolio"
git push origin main
```
Expected: push succeeds; the Vercel project linked to `mymind-clone-web` `main` starts a production deploy automatically.

- [ ] **Step 2: If no auto-deploy, deploy via CLI**

```bash
npm i -g vercel
cd /Users/senik/Desktop/mymind-clone-web/apps/web
vercel link        # select the existing curate-your-own-network project
vercel --prod
```

- [ ] **Step 3: Verify the LIVE guest demo**

Run:
```bash
echo "--- live /guest ---"; curl -sI https://curate-your-own-network.stussysenik.com/guest | grep -iE "^HTTP|location|set-cookie"
echo "--- live / as guest ---"; curl -sI --cookie "mm_guest=1" https://curate-your-own-network.stussysenik.com/ | grep -iE "^HTTP|content-security-policy|x-frame-options"
```
Expected: `/guest` 307 + sets cookie; `/` with cookie → 200, `content-security-policy: frame-ancestors https://stussysenik.com 'self'`, no `x-frame-options: DENY`.

---

## Task 12: Wire the portfolio `/works` BYOA tile to the live demo

**Files:** Modify `/Users/senik/Desktop/sveltekit-portfolio-forever/src/routes/works/+page.svelte`

The BYOA entry currently uses a static preview, which renders an image instead of the live app. Point it at the framable `/guest` URL and drop the `preview` so it uses the iframe path.

- [ ] **Step 1: Edit the `BYOA` project entry.** Find:

```ts
        {
            title: "BYOA: Build your own algorithm",
            url: "https://curate-your-own-network.stussysenik.com",
            category: "personal software",
            preview: "/previews/curate-your-own-network.png",
        },
```
Replace with:
```ts
        {
            title: "BYOA: Build your own algorithm",
            url: "https://curate-your-own-network.stussysenik.com/guest",
            category: "personal software",
        },
```
(Removing `preview` makes the tile use the existing `<iframe ... sandbox="allow-scripts allow-same-origin">` branch already in the template. The `/guest` URL sets the cookie and lands on the populated demo; CSP `frame-ancestors https://stussysenik.com` permits the embed.)

- [ ] **Step 2: Verify locally**

```bash
cd /Users/senik/Desktop/sveltekit-portfolio-forever
npm run dev &
sleep 6
# open http://localhost:5173/works — the BYOA tile should show the live demo grid, not a screenshot
```
Expected: BYOA tile renders the live guest demo in the iframe.

- [ ] **Step 3: Commit**

```bash
cd /Users/senik/Desktop/sveltekit-portfolio-forever
git add src/routes/works/+page.svelte
git commit -m "feat(works): embed live BYOA guest demo instead of static preview

Co-Authored-By: Claude Opus 4.8 (1M context) <noreply@anthropic.com>"
```

---

## Self-Review

**Spec coverage** (against `2026-06-06-byoa-three-stack-untangle-design.md`, Phase 1 only):
- Guest access / no `/login` for outsiders → Tasks 3–6, 11 ✓
- Read-only / mutations blocked → relies on existing `getUser()` 401 (noted Task 6) ✓
- Iframe-embeddable by portfolio → middleware CSP (Task 6) + Task 12 ✓
- Curated media-rich demo content → Task 9 ✓
- Deploy to existing Vercel project, verify live → Task 11 ✓
- Portfolio `/works` shows live demo → Task 12 ✓
- Preserve at-risk work → Task 1 ✓
- Renames/Redwood recovery → **Phase 2, intentionally out of this plan** ✓

**Placeholder scan:** New files carry full content; modified files show exact find/replace anchors; demo curation is a concrete export-rank-map procedure with a programmatic acceptance gate (not "add data later").

**Type consistency:** `isGuest()` (async, from `@/lib/guest`) used identically in `page.tsx` and `CardGrid.tsx`; `GUEST_COOKIE` imported from `@/lib/guest-cookie` in middleware and route; `getDemoCards()`/`DEMO_CARDS`/`DEMO_USER_ID` names match the existing file.

**Open risk flagged in-plan:** if `next.config.ts` sets a static `X-Frame-Options`, Task 6 Step 2 catches and removes it.
