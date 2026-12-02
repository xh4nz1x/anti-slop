# Dark mode and theming

> **TL;DR**
> - Dark mode is a second design, not an inversion: elevation by lightness, hairlines instead of shadows, desaturated and lightened accents, contrast re-checked.
> - Same token names in every theme; components never branch on theme.
> - Default theme by use scene; respect `prefers-color-scheme` and offer a toggle that persists.
> - Theme browser surfaces too: `color-scheme`, scrollbars, form controls, selection, `theme-color`.

## Contents
1. Token architecture · 2. Dark ramp · 3. Elevation & borders · 4. Accents & semantic colors · 5. Images, logos, charts · 6. Switching · 7. Multi-brand & white-label · 8. Checklist

## 1. Token architecture
- Semantic tokens (`--color-bg`, `--color-surface`, `--color-text-secondary`, …) defined per theme; components only use semantic tokens.
- `color-scheme: light dark` on `:root`; `light-dark(<light>, <dark>)` for single-declaration tokens where supported, or `[data-theme]` blocks + `prefers-color-scheme` fallback.
- Pattern: `@media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) {…} }` and `:root[data-theme="dark"] {…}` so both the OS setting and an explicit toggle work.

## 2. Dark ramp
- Background L ≈ 13–19% (OKLCH), slightly tinted with the world hue; avoid pure #000 except OLED-specific "true black" modes.
- Surfaces step up in lightness: bg → surface (+3–4%) → raised (+3–4%) → overlay.
- Text: primary L ≈ 90–95% (not pure white), secondary ≈ 72–78%, muted ≈ 62–68% — check 4.5:1 for each against its actual surface.
- Reduce large bright areas; full-white cards on dark pages glare.

## 3. Elevation & borders
- Shadows are nearly invisible on dark; use lighter surfaces and 1px hairlines (white at 8–15%).
- Optional subtle top highlight on raised elements: `inset 0 1px 0 rgb(255 255 255 / .05)`.
- Avoid glowing borders and colored halos as the dark-mode "premium" device.

## 4. Accents & semantic colors
- Lower chroma ~20–30% and raise lightness so accents don't vibrate; keep accent text ≥ 4.5:1 on dark surfaces.
- Text on accent buttons may flip to dark ink in dark mode; use a paired `--color-accent-contrast` token.
- Semantic surfaces: low-alpha tints of the status color; status text lighter variant.

## 5. Images, logos, charts
- Provide dark variants of logos and diagrams; transparent PNG logos with dark ink vanish on dark.
- Screenshots: match the theme or frame them.
- Optionally dim large photos slightly (`filter: brightness(.9)`) in dark mode.
- Chart palettes need their own dark-tuned values; gridlines very subtle.

## 6. Switching
- Three options: System (default), Light, Dark. Persist choice; apply before first paint (inline script setting `data-theme`) to avoid flash.
- Transitions on theme switch: none or a quick crossfade (View Transitions); never animate every color property on every element.
- `<meta name="theme-color">` per scheme; `scrollbar-color`, `accent-color`, `::selection`, `caret-color` per theme.

## 7. Multi-brand & white-label
- Brand layer overrides only primitives (accent hue, radius, font); semantic layer stays stable.
- Validate contrast per brand automatically; customers pick terrible accent colors — derive accessible variants (`accent-text`, `accent-contrast`) programmatically.

## 8. Checklist
- [ ] Every semantic token defined in both themes; no component-level theme branching.
- [ ] Contrast checked in dark for all text roles, borders, focus.
- [ ] Elevation readable without shadows.
- [ ] Logos/images/charts have dark variants.
- [ ] No flash of wrong theme; choice persisted; system default respected.
