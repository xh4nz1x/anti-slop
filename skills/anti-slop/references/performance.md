# Performance

> **TL;DR**
> - Budgets (p75, mobile): **LCP < 2.5s, INP < 200ms, CLS < 0.1**. Slow interfaces feel cheap no matter how they look.
> - Fonts: ≤ 2 families, ≤ 4 files on the critical path, WOFF2, subset, preload one, metric-matched fallback.
> - Images: modern formats, responsive sizes, explicit dimensions, lazy below the fold, LCP image prioritized.
> - Effects cost: large blurs, stacked `backdrop-filter`, multiple WebGL canvases and JS animation loops are budget items, not free decoration.

## Contents
1. Budgets · 2. Loading critical content · 3. Fonts · 4. Images & video · 5. JavaScript · 6. Rendering & effects · 7. Perceived performance · 8. Measuring · 9. Checklist

## 1. Budgets
| Metric | Good | Notes |
|---|---|---|
| LCP | < 2.5s | hero image/heading; preload, prioritize, server-render |
| INP | < 200ms | break up long tasks; avoid heavy handlers |
| CLS | < 0.1 | dimensions on media; reserve space; stable fonts |
| JS (initial, compressed) | ~< 150–200 KB for marketing pages | split by route |
| Fonts | ≤ 4 files, ~< 100 KB total | subset |
| Hero image | ~< 200 KB | AVIF/WebP, correct size |

## 2. Loading critical content
- Server-render or statically generate marketing pages; content visible without JS.
- Inline critical CSS for above-the-fold where the stack supports it; defer non-critical scripts.
- `fetchpriority="high"` on the LCP image; don't lazy-load it.
- `preconnect` to critical third-party origins; audit third-party scripts (chat, analytics, A/B), each costs.

## 3. Fonts
- WOFF2, `unicode-range` subsets per script, variable fonts when they replace ≥ 3 static files.
- `font-display: swap` (or `optional`), preload the single most important file.
- Fallback with `size-adjust`/`ascent-override`/`descent-override` matched to the web font → no layout shift.
- Self-host when possible.

## 4. Images & video
- AVIF/WebP with fallback; `srcset` + `sizes`; never serve 3000px images into 400px slots.
- `width`/`height` attributes or `aspect-ratio`.
- `loading="lazy"` + `decoding="async"` below the fold.
- SVG for icons/logos (optimized); icon libraries tree-shaken (import individual icons).
- Video: compressed, `preload="none"` or `metadata`, poster image, no autoplay of heavy video on mobile data.

## 5. JavaScript
- Don't add a dependency for a cosmetic effect (animation libs for a fade, 3D libs for a gradient).
- Code-split by route; lazy-load heavy widgets (editors, charts, maps) on demand.
- Avoid hydration of static content; islands/partial hydration where the framework allows.
- Long tasks > 50ms: yield (`scheduler.yield`, `setTimeout`), move to workers, virtualize long lists.
- Debounce search/filter inputs (~200–300ms); avoid layout thrashing (read then write).

## 6. Rendering & effects
- Animate compositor-friendly properties only (see `motion.md`).
- `backdrop-filter` and large `filter: blur()` are expensive, especially on mobile and Safari; limit count and size; never animate them on large areas.
- Box-shadows on hundreds of list items cost paint; use borders in dense lists.
- WebGL/shader scenes: one context max per view, pause when off-screen or tab hidden, disable under reduced motion and on low-power devices, fall back to a poster image when the context fails. Decorative shader backgrounds don't belong on content-first sites (cafés, docs, shops); a 3D scene that shows the product or place can (`3d-and-spatial.md`).
- `content-visibility: auto` on long pages.

## 7. Perceived performance
- Instant feedback on input (< 100ms): pressed states, optimistic UI for safe actions.
- Skeletons for content that takes > ~300ms; keep stale data visible while refreshing.
- Prefetch likely next routes on hover/intent; cache aggressively.
- Avoid spinners that block the whole screen for partial updates.

## 8. Measuring
- Lab: Lighthouse/PageSpeed, WebPageTest, DevTools Performance panel (CPU 4× slowdown, slow 4G).
- Field: Core Web Vitals (CrUX, RUM via `web-vitals`).
- Check on a mid/low-end Android phone, not only a fast laptop.

## 9. Checklist
- [ ] LCP element identified and prioritized; no lazy LCP.
- [ ] Fonts subset/preloaded with metric-matched fallback; no FOIT/CLS.
- [ ] Images sized, modern formats, lazy below the fold.
- [ ] No cosmetic dependencies; heavy widgets lazy-loaded.
- [ ] Effects within budget; animations compositor-only.
- [ ] Vitals measured (lab at least; say if field data unavailable).
