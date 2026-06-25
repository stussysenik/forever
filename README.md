# forever/

Centralized, framework-free design-system core for the **"forever" portfolio pattern** —
the same portfolio rebuilt across frameworks (SvelteKit / Eleventy / Astro / Next). The
expensive, re-authored-every-time layer (tokens · state machines · variant logic · utils)
lives here once; each incarnation renders it in its own native view layer.

This is the **Phase 1 proof slice** for OpenSpec change
`002-lit-design-system-superrepo` (see that change in the sveltekit repo for the full
decision trail). It exists to de-risk the seam before absorbing the real apps.

```
packages/
  tokens/   tokens.css — CSS custom properties (the cross-framework styling contract)
  core/     framework-free xstate machines (no @xstate/svelte binding)
  ui-lit/   Lit primitives + a reactive controller that drives an xstate actor
apps/
  sveltekit-probe/  real SvelteKit app — consumes tokens + <x-theme-switcher> under real SSR
```

## The proof slice: `<x-theme-switcher>`

A single vertical slice exercises every hard case:

1. reads `--color-*` tokens **through the Shadow DOM boundary**,
2. drives the real `theme.ts` xstate machine via a **Lit reactive controller** (no
   `@xstate/svelte`),
3. toggles `data-theme` on `:root` and the change **propagates across the boundary**,
4. renders **under real SvelteKit SSR** with no unacceptable FOUC.

## Run it

```sh
bun install
bun run build:packages          # build @forever/core then @forever/ui-lit
cd apps/sveltekit-probe
bun run build && node build      # real SSR server on :3000
# or: bun run dev                # vite dev (real SSR + hydration)
```

## Why tokens are the contract

Custom properties inherit across shadow boundaries; UnoCSS/Tailwind utility strings do
not. So inside `ui-lit`, CVA (when added) emits **semantic** class names defined in
`static styles` and driven by these tokens. Tokens are the one thing every host can supply.
