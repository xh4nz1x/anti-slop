# Responsive and adaptive

> **TL;DR**
> - Recompose for each size; don't shrink. Phones get reading order, priorities and bottom-reachable actions.
> - Check 320 · 390 · 768 · 1024 · 1440 · 1920 and 200% zoom. No horizontal scroll anywhere.
> - Content-driven breakpoints and container queries for components; fluid type with `clamp()` in `rem`; `minmax(0,1fr)` and `min-width: 0` to let things shrink.
> - Touch vs pointer is a capability (`pointer`, `hover` media), not a screen size.

## Contents
1. Widths & breakpoints · 2. Strategy per surface · 3. Fluid sizing · 4. Container queries · 5. Navigation · 6. Tables & data · 7. Media · 8. Input capabilities · 9. Large screens · 10. Checklist

## 1. Widths & breakpoints
Test widths: **320** (small phones, zoomed), **390** (common phone), **768** (tablet portrait), **1024** (tablet landscape/small laptop), **1440** (laptop/desktop), **1920** (large desktop). Add 360/430 for Android/large phones when mobile is primary.
Breakpoints come from content (where the layout breaks), typically around 640, 960, 1280. Name them by purpose, not device.

## 2. Strategy per surface
| Surface | Phone | Tablet | Desktop |
|---|---|---|---|
| Marketing | single column, hero 34–44px, visual below text or cropped, sticky bottom CTA optional | 2-column splits return | full composition, capped container |
| App shell | top bar + bottom nav or drawer; one pane | rail + content; master–detail for wide | sidebar + content + optional inspector |
| Forms | full-width fields, full-width submit | single column centered | single column 480–640 |
| Tables | priority columns / card rows / scroll container | more columns | full table |
| Dashboards | stacked widgets by priority; main metric first | 2 columns | grid with dominant chart |
| Docs | content only, TOC in a menu | content + TOC | nav + content + TOC |

## 3. Fluid sizing
```css
h1 { font-size: clamp(2.125rem, 1.4rem + 3vw, 4.5rem); }   /* rem + vw, never bare vw */
.section { padding-block: clamp(3rem, 2rem + 4vw, 8rem); }
.container { width: min(100% - 2 * var(--gutter), 1280px); margin-inline: auto; }
:root { --gutter: clamp(16px, 4vw, 32px); }
```
- Sizes in `rem` so OS/browser text settings scale them.
- Avoid fixed heights; use `min-height` and intrinsic sizing.

## 4. Container queries
```css
.card-list { container-type: inline-size; }
@container (min-width: 520px) { .card { grid-template-columns: 160px minmax(0, 1fr); } }
```
Use when a component appears in different widths (sidebar vs main). `container-type: size` needs a definite height — usually you want `inline-size`.

## 5. Navigation
- Desktop: visible nav (top for ≤ 5–6 items, sidebar for more).
- Tablet: collapsible sidebar/rail.
- Phone: bottom tab bar (apps, 3–5 items) or menu button opening a full-screen sheet (sites). Current location visible.
- Don't hide primary nav behind a hamburger on desktop.

## 6. Tables & data
- Choose: hide low-priority columns (with a "Columns" control), horizontal scroll inside a bordered container with sticky first column and a visible scroll affordance, or transform rows into stacked key–value cards.
- Never let the page itself scroll horizontally because of a table.
- Charts: reduce ticks, allow horizontal scroll for long ranges, or show a summary + "View chart" on phones.

## 7. Media
- `max-width: 100%; height: auto;` plus `width/height` attributes or `aspect-ratio` to prevent layout shift.
- Responsive images: `srcset` + `sizes`; art direction via `<picture>` (different crops for phone).
- Background images: `image-set()`; never rely on them for content.
- Video: poster image, `playsinline`, muted autoplay only if decorative and paused under reduced motion.

## 8. Input capabilities
```css
@media (hover: hover) and (pointer: fine) { /* hover effects */ }
@media (pointer: coarse) { :root { --control-h: 44px; } }
@media (any-pointer: coarse) { /* hybrid devices: keep targets large */ }
```
- Touch: no hover-only content, larger targets, swipe alternatives.
- Keyboard: shortcuts only on devices with keyboards; show hints accordingly.

## 9. Large screens
- Cap content width; let gutters grow; keep the same column count instead of stretching cards.
- Use extra space for context (inspector panels, side-by-side detail) in apps, not for bigger whitespace.
- At 1920+ check that hero images don't pixelate and that line lengths stay ≤ 75ch.

## 10. Checklist
- [ ] Screenshots at 320/390/768/1024/1440/1920 reviewed (state which were actually rendered).
- [ ] No horizontal scroll; no overlapping/clipped elements; button labels don't wrap.
- [ ] Phone layout recomposed: priorities, reading order, reachable actions.
- [ ] Fluid type in `rem`; 200% zoom works.
- [ ] Hover gated; touch targets large; tables have a strategy.
- [ ] Media sized; no layout shift.
