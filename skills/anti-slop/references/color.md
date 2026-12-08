# Color

> **TL;DR**
> - Define **roles** before hues: background, surfaces, borders, 3 text roles, one accent, focus, semantic states.
> - Neutrals from one ramp tinted toward the product world (OKLCH chroma 0.003–0.015); no raw #000/#fff.
> - One accent, used for actions and current state, ≤ ~5% of the viewport. Color in content (data, status, media), not in chrome.
> - Contrast: text 4.5:1, large text/UI/focus 3:1, in both themes. Never color alone.
> - Gradients: only tonal shifts inside one hue, data encodings, or genuine brand assets. Dark mode is designed, not inverted.

## Contents
1. Roles · 2. Building ramps in OKLCH · 3. Accent discipline · 4. Semantic colors · 5. Gradients, glows, glass · 6. Dark mode · 7. Data-viz color · 8. Browser surfaces · 9. Checks

## 1. Roles
| Role | Use | Note |
|---|---|---|
| bg | page | slightly tinted, not #fff in light, not #000 in dark |
| surface / raised / sunken | cards, menus, wells | steps of ~2–4% L in light, ~3–6% in dark |
| border / border-strong | hairlines / input edges | 6–15% ink / ~20% ink; input boundary ≥ 3:1 if it's the only affordance |
| text | primary content | ~7:1+ ideal for reading surfaces |
| text-secondary | supporting text | ≥ 4.5:1 |
| text-muted | meta, captions, placeholders | ≥ 4.5:1 for anything meaningful; never for body |
| accent + accent-contrast | primary action, links, selection, current nav | paired token for text on accent |
| focus | focus rings | ≥ 3:1 against adjacent colors |
| success/warning/danger/info | status | each with -surface (tint) and -text (contrast-safe) variants |

## 2. Building ramps in OKLCH
- Use OKLCH for perceptual steps. Neutral ramp: same hue as the world, chroma 0.003–0.015; lower chroma near white and black.
- Light paper L 96–99; dark paper L 13–19. Ink L 16–24 (light) / 88–96 (dark).
- Accent chroma ~0.10–0.20; check sRGB gamut (browsers don't gamut-map raw OKLCH perfectly, test the rendered value).
- Tints: `color-mix(in oklab, var(--color-accent) 12%, var(--color-bg))` rather than ad-hoc rgba.
- Secondary text on a colored surface: tint it from that surface's hue, don't use gray.

## 3. Accent discipline
- One accent. A second accent only with a clearly separate role (e.g. brand vs. data highlight), never "for variety".
- Accent for: primary buttons, links, selected/active states, focus, one moment. Not for: headings, all icons, borders, section backgrounds.
- Accent coverage ≤ ~5% of the viewport (fail at ~8%) except in a deliberate brand band.
- Choose accent from the world (see `direction-and-modes.md`). If unsure, a desaturated brand-adjacent color beats a saturated default.
- Avoid the Tailwind default-palette look: `indigo-500`, `violet-500`, `blue-600` as unchosen accents (`COL-25`, the scanner reports it).
- For a new visual direction, let the user choose the palette by looking at it (`design-seed.mjs --count 3 --html <file>`).

## 4. Semantic colors
- Never only color: pair with icon and text ("Failed", "Paid").
- Use tints for backgrounds (`-surface`), saturated for icons/borders, darker for text.
- Starting points (adjust to world): positive `#16a34a` light / `#4cc38a` dark; negative `#dc2626` light / `#e5484d` dark; warning amber with dark text (yellow text fails contrast).
- Don't paint whole cards in status colors; mark the status element.

## 5. Gradients, glows, glass
- Allowed: tonal shift within one hue (L ±4–8%), data scales, image overlays in the page color to blend edges, brand assets.
- Not allowed by default: hue→hue gradients on surfaces/text/buttons, gradients past 3 stops, colored glows, neon borders, glass on ordinary cards.
- Glass is acceptable over real content (media controls, map overlays) with sufficient contrast and a `prefers-reduced-transparency` fallback to solid.
- Radial light spots, if used as an art-directed moment: use an eased falloff (e.g. many stops or `(1 − t²)³`-like curve), never linear-to-transparent (visible rim).

## 6. Dark mode
- Design it: re-pick surface steps, desaturate accents (lower chroma ~20–30%), lighten them to keep contrast.
- Surfaces get *lighter* as they elevate. Shadows are weak; use hairlines.
- Avoid pure black backgrounds with pure white text (halation); ink ~L 90–95 on bg ~L 14–18.
- Images: consider reducing brightness of large bright images; provide dark-variant logos.
- `color-scheme: light dark` + `light-dark()` or theme tokens; theme scrollbars and form controls.
- Choose default theme by use scene (night ops, media, coding) not by category stereotype. Offer the toggle when users span contexts.
- Check both themes for every component state.

## 7. Data-viz color
- Single series: one color. Highlight via accent on one series, others neutral.
- Categorical: ≤ 6–8 distinct, colorblind-safe hues with similar lightness; don't reuse semantic red/green for categories.
- Sequential: one hue, lightness ramp. Diverging: two hues around a neutral midpoint.
- Never gradients inside bars; never glow; gridlines at very low contrast; labels readable.
- Legend order matches visual order; direct labels beat legends.

## 8. Browser surfaces
Theme the details models skip: `::selection` (accent tint), `caret-color`, `accent-color` for native checkboxes/radios/range, `scrollbar-color` in dark UIs, link `text-underline-offset: 0.15–0.2em` and `text-decoration-thickness`, `<meta name="theme-color">` per scheme, `::placeholder` contrast.

## 9. Checks
- [ ] Every color comes from a token; no literals in components.
- [ ] Contrast measured (not eyeballed) for text-secondary, text-muted, placeholder, disabled-with-meaning, accent text on bg, text on accent, borders of inputs, focus ring, in both themes.
- [ ] Status readable in grayscale.
- [ ] Accent coverage small; no glow, no hue gradients without reason.
- [ ] `forced-colors: active` doesn't hide boundaries (use real borders/outlines, not only box-shadows, for essential edges).
