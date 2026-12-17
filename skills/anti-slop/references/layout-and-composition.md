# Layout and composition

> **TL;DR**
> - Content decides layout. Understand relationships (comparison, sequence, hierarchy, focus) first, then choose table, list, steps, split, grid.
> - One lead per screen. Chrome quiet, content loud. Zoom out to 25%: if every block is the same gray, hierarchy is flat.
> - Space groups things: inside < between. More space above headings than below.
> - Apps use an app shell, not a marketing column. Marketing uses a capped container where gutters grow at 1920.
> - No horizontal overflow at any width; fix the cause (`min-width: 0`, `minmax(0,1fr)`), never mask it.

## Contents
1. Hierarchy · 2. Grouping & rhythm · 3. Grids · 4. Containers & widths · 5. App shell · 6. Composition patterns · 7. Alignment · 8. Density · 9. Robust CSS layout · 10. Tests

## 1. Hierarchy
- Decide the first, second and third thing the user should see. Express it with size, weight, position, contrast and space, in that order, before color.
- One primary action per view. Secondary actions visually quieter. Destructive actions separated.
- Navigation and utilities stay quiet so content is easy to find.
- Squint test: blur your eyes (or the screenshot); the lead should still stand out.
- Zoom-out test: page at 25%, sections should have different weights and shapes.

## 2. Grouping & rhythm
- Proximity: related items close (4–8), groups apart (16–32), sections far (48–128).
- Rhythm varies with content: a dense table section and a statement section shouldn't share padding.
- Prefer spacing and alignment to boxes. Add a hairline before adding a card. Add a card only for distinct objects.
- Heading sits closer to its content than to the previous section.

## 3. Grids
- 12-column for marketing and complex layouts (gap 24 desktop, 16 tablet, 12–16 phone); 4 columns on phone.
- Use `grid-template-columns: repeat(auto-fit, minmax(min(280px, 100%), 1fr))` for card collections; `minmax(0, 1fr)` tracks to allow shrinking.
- Asymmetric splits (5/7, 4/8, 7/5) read more designed than 6/6 or thirds when content differs in importance.
- Subgrid for aligning card internals across a row (titles, prices, buttons on one line).
- Don't force 3 columns; 2, 4, or a single list are often right.

## 4. Containers & widths
| Surface | Max content width |
|---|---|
| Marketing container | 1120–1280 (text blocks 560–720) |
| Prose/docs | 60–75ch (~680–760px) with side nav/TOC outside |
| Forms | 480–640 single column |
| Settings | 720–960 with grouped sections |
| App content | fluid, capped 1440–1600 |
At 1920+: gutters grow, the measure doesn't; column counts stay. Equal left/right content edges.

## 5. App shell
- Sidebar 240–280 (collapsible to 56–72 icon rail), header 56–64, content padding 24–32 (16 on phone).
- Page header: title (+ breadcrumb), one primary action right, secondary actions in a menu; filters/toolbars below.
- Main content fluid. Detail views: list + detail split (master–detail) on wide screens, push navigation on narrow.
- Below ~1024: sidebar becomes a drawer or rail; below ~640: bottom nav or top bar + drawer.
- Never shrink an app into a centered 768px column.

## 6. Composition patterns
Choose by content:
- **Split** (text + visual ≥ half width), feature explanation, hero.
- **Product-first**: big real screenshot/interactive demo, headline above or beside.
- **Statement**: type-led, short, generous space; use once.
- **Annotated screenshot**: callouts pointing to real UI.
- **Steps/timeline**: real sequence; numbered.
- **Comparison table**: plans, before/after, vs. alternatives (honest).
- **Single big example**: one realistic use case shown fully beats six teasers.
- **List with detail**: features as plain rows with one sentence each.
- **Master–detail**: apps with collections.
- **Bento**: only for dashboards with real widgets or genuinely varied media; with clear hierarchy.
More forms with structure, strengths, limits and phone behavior: `composition-library.md`.
Centered stacks: for short single-focus moments (empty states, short hero without visual, closing CTA). Long headlines and paragraphs align left.

## 7. Alignment
- One reading edge per section; text columns start on the same vertical line from section to section.
- Align numbers right, text left, icons optically centered with text (they often need 1px nudge).
- Baseline-align mixed sizes in a row (`align-items: baseline`) where text sits side by side.
- When text wraps next to an icon/avatar, align to the first line (`align-items: flex-start`), not center.
- Optical adjustments (≤ 2px) allowed, few and documented.

## 8. Density
- Operate surfaces can be dense if aligned and grouped: 13–14px text, 32–36px rows, 8–12px gaps. Provide comfortable mode when users differ.
- Persuade surfaces: ~80 words per screen, one idea per section, one section per screen height at 1440×900 as a guide.
- Progressive disclosure for advanced options; don't show every setting at once.
- Cognitive load: ≤ 4–5 options per decision, ≤ 5–7 top-level nav items, 1 primary + 1–2 secondary actions.

## 9. Robust CSS layout
```css
html, body { overflow-x: clip; }           /* last-resort guard, not a fix */
.flex-child { min-width: 0; }              /* allow text truncation in flex */
.grid { grid-template-columns: minmax(0, 1fr) 320px; }
.text { overflow-wrap: anywhere; }         /* long tokens in narrow places */
img, video { max-width: 100%; height: auto; }
.hero { min-height: 100svh; }              /* not 100vh */
```
- Never `width: 100vw` (includes scrollbar). Never fix overflow with `overflow: hidden` on containers that hold focus rings or popovers.
- Use logical properties (`margin-inline`, `padding-block`, `inset-inline-start`) for RTL.
- Container queries for components that live in different widths (`container-type: inline-size`).
- `aspect-ratio` on media to prevent layout shift.
- Sticky: one sticky element per edge; check it doesn't cover anchors (`scroll-margin-top`).

## 10. Tests
- [ ] Squint + 25% zoom: clear lead, varied sections.
- [ ] No horizontal scroll 320–1920; no clipped focus rings.
- [ ] At 1920 the container is capped; at 320 nothing overlaps.
- [ ] Hero headline + one sentence + primary action visible at 1280×800 (marketing).
- [ ] Reading order in DOM = visual order.
- [ ] Spacing values all from the scale.
