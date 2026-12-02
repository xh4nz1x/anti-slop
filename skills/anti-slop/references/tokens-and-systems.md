# Tokens and systems

> **TL;DR**
> - Most slop is inconsistency: "one page using five values where it needed two". Pick **one scale per property** and hold it everywhere.
> - Spacing 4-based; radius by size with the concentric rule; elevation ladder with ≤ 2 shadows; z-index ladder; semantic color tokens; one control height per density.
> - Audit by listing every radius, shadow, gap, font size and color in the code — values used once are suspects.

## Contents
1. Token layers · 2. Spacing · 3. Radius · 4. Elevation · 5. Z-index · 6. Sizing & density · 7. Borders · 8. Motion tokens · 9. Consistency audit · 10. Starter token file

## 1. Token layers
- **Primitive**: raw values (`--gray-50…950`, `--space-4`). Never used directly in components.
- **Semantic**: roles (`--color-bg`, `--color-surface`, `--color-surface-raised`, `--color-border`, `--color-text`, `--color-text-secondary`, `--color-text-muted`, `--color-accent`, `--color-accent-contrast`, `--color-focus`, `--color-success|warning|danger|info` + their `-surface` and `-text` variants).
- **Component** (optional): `--button-height-md`, `--card-padding`. Only when a component genuinely deviates.
Every color and font goes through a token. No literal colors in components.

## 2. Spacing
Scale: **4 8 12 16 20 24 32 40 48 64 80 96 128** (2px allowed only for optical nudges, ≤ 3 per screen).
| Relationship | Value |
|---|---|
| Icon ↔ label inside control | 6–8 |
| Control inner padding | 8–12 vertical / 12–16 horizontal |
| Related items (label ↔ input, list rows) | 4–8 |
| Items in a group | 8–16 |
| Between groups | 16–24 (app) / 24–32 (marketing) |
| Card padding | 16 (compact) / 20–24 (default) |
| Page edge | 16 phone / 24–32 desktop |
| Between sections | 32–64 app / 80–128 marketing (≥ ~120 at 1440 for marketing) |
| Heading → its content | 8–16 below; more space **above** a heading than below |
Use `gap` for sibling rhythm, not margins on children. Proximity communicates grouping: inner spacing < outer spacing, always.

## 3. Radius
Pick 2–3 values by element size:
- `--radius-sm` 4–6: tags, checkboxes, kbd, small chips.
- `--radius-md` 6–10: buttons, inputs, menus.
- `--radius-lg` 12–16: cards, dialogs. 16–20: sheets, large panels.
- `--radius-full`: avatars, small status chips, toggles. Not for cards or large buttons by default.
Concentric rule: nested radius = outer radius − padding (min 2–4px). A 16px card with 8px padding holds 8px-radius children.
Sharp systems (0–2px) are valid; commit across the product.

## 4. Elevation
Ladder, lightest first: **whitespace → 1px hairline → tinted well (no border) → card (border OR shadow) → floating layer (shadow)**.
- ≤ 2 shadow tokens. Light theme examples: `--shadow-sm: 0 1px 2px rgb(0 0 0 / .05)`; `--shadow-float: 0 8px 24px rgb(0 0 0 / .08), 0 2px 6px rgb(0 0 0 / .04)`.
- Shadows need an offset and soft blur; a zero-offset colored halo is decoration.
- Dark theme: elevate by lightness step (+3–6% L per level) and hairlines; shadows mostly invisible. Optional top highlight `inset 0 1px 0 rgb(255 255 255 / .06)`.
- Never border + wide shadow on the same element ("ghost card").

## 5. Z-index ladder
`base 0 · raised 10 · dropdown 100 · sticky 200 · header 300 · overlay/backdrop 400 · modal 500 · toast 600 · tooltip 700`. Never `9999`. Prefer the top layer (`<dialog>`, `popover`) over z-index fights.

## 6. Sizing & density
- Control heights: **compact 32 · default 36 · comfortable 40 · touch 44–48 · marketing 44–52**. Pick one per density; bump to touch size under `(pointer: coarse)`.
- Row heights: table 36–44 default, 28–32 compact, 48–56 comfortable/touch.
- Icon sizes: 16 (dense UI), 20 (default), 24 (touch/nav). One stroke width (1.5 or 1.75 or 2) across the set.
- Offer a density toggle in data-heavy tools rather than making everything compact.

## 7. Borders
- Hairline: 1px, ink at 6–10% (light) / 8–15% (dark). Stronger 1px at ~18% for inputs (must reach 3:1 against background where it's the only boundary of a control).
- 2px+ borders only for focus, selection, or an explicitly brutalist system — never on rounded content containers.

## 8. Motion tokens
```css
--dur-instant: 100ms;   /* press, toggle */
--dur-fast: 150ms;      /* hover, small state */
--dur-base: 220ms;      /* menus, popovers */
--dur-slow: 320ms;      /* dialogs, drawers */
--dur-entrance: 600ms;  /* one authored entrance */
--ease-out: cubic-bezier(0.23, 1, 0.32, 1);
--ease-in-out: cubic-bezier(0.77, 0, 0.175, 1);
--ease-drawer: cubic-bezier(0.32, 0.72, 0, 1);
```

## 9. Consistency audit
1. Extract every value: `grep -Eo` radii, box-shadows, gaps/margins/paddings, font sizes, font families, colors (or run `slop-scan.mjs --inventory`).
2. Histogram them. Values used once → snap to the nearest token. More than ~8 spacing values, ~3 radii, ~2 shadows, ~8 type sizes, ~3 weights, ~2 families → consolidate.
3. Screenshot every page side by side; zoom out to 25%. Drift between pages and flat hierarchy show up immediately.
4. Write the result as rules (DESIGN.md or tokens file) so the next agent can't drift.

## 10. Starter token file
```css
:root {
  color-scheme: light dark;
  /* neutrals: tinted toward the product world; adjust hue */
  --color-bg: oklch(98.5% 0.004 85);
  --color-surface: oklch(100% 0 0);
  --color-surface-sunken: oklch(96.5% 0.005 85);
  --color-border: oklch(20% 0.01 85 / 0.10);
  --color-border-strong: oklch(20% 0.01 85 / 0.22);
  --color-text: oklch(22% 0.01 85);
  --color-text-secondary: oklch(42% 0.01 85);
  --color-text-muted: oklch(52% 0.01 85);   /* verify ≥ 4.5:1 where it carries meaning */
  --color-accent: oklch(55% 0.15 250);      /* replace with the product's accent */
  --color-accent-contrast: oklch(99% 0 0);
  --color-focus: var(--color-accent);
  --space-1: 4px; --space-2: 8px; --space-3: 12px; --space-4: 16px; --space-5: 20px;
  --space-6: 24px; --space-8: 32px; --space-10: 40px; --space-12: 48px; --space-16: 64px;
  --space-20: 80px; --space-24: 96px; --space-32: 128px;
  --radius-sm: 6px; --radius-md: 8px; --radius-lg: 14px; --radius-full: 999px;
  --shadow-sm: 0 1px 2px oklch(0% 0 0 / 0.05);
  --shadow-float: 0 8px 24px oklch(0% 0 0 / 0.08), 0 2px 6px oklch(0% 0 0 / 0.04);
  --control-h: 36px;
}
@media (prefers-color-scheme: dark) {
  :root:not([data-theme="light"]) {
    --color-bg: oklch(17% 0.006 85);
    --color-surface: oklch(20.5% 0.006 85);
    --color-surface-sunken: oklch(15% 0.006 85);
    --color-border: oklch(95% 0.01 85 / 0.10);
    --color-border-strong: oklch(95% 0.01 85 / 0.20);
    --color-text: oklch(93% 0.006 85);
    --color-text-secondary: oklch(76% 0.008 85);
    --color-text-muted: oklch(66% 0.008 85);
    --color-accent: oklch(70% 0.13 250);
    --color-accent-contrast: oklch(18% 0.01 250);
  }
}
@media (pointer: coarse) { :root { --control-h: 44px; } }
```
Values are illustrative: re-derive hue from the World, then verify contrast.
