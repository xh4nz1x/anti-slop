---
# Machine-readable tokens. Keep in sync with the code (state which is canonical below).
name: <Product name>
version: 1
updated: <YYYY-MM-DD>
canonical: code   # or: this-file
colors:
  light: { bg: "", surface: "", surface-sunken: "", border: "", border-strong: "", text: "", text-secondary: "", text-muted: "", accent: "", accent-contrast: "", focus: "{colors.light.accent}", success: "", warning: "", danger: "", info: "" }
  dark:  { bg: "", surface: "", surface-sunken: "", border: "", border-strong: "", text: "", text-secondary: "", text-muted: "", accent: "", accent-contrast: "", focus: "{colors.dark.accent}", success: "", warning: "", danger: "", info: "" }
typography:
  sans: ""
  display: ""        # optional; omit if same as sans
  mono: ""           # code, IDs, measurements only
  scale: []          # e.g. [12, 13, 14, 16, 18, 22, 28, 36]
  weights: []        # e.g. [400, 500, 600]
space: [4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96, 128]
radius: { sm: 6, md: 8, lg: 14, full: 999 }
shadow: { sm: "", float: "" }
control-height: { compact: 32, default: 36, touch: 44 }
motion: { instant: 100ms, fast: 150ms, base: 220ms, slow: 320ms, ease-out: "cubic-bezier(0.23, 1, 0.32, 1)", ease-in-out: "cubic-bezier(0.77, 0, 0.175, 1)" }
breakpoints: { sm: 640, md: 960, lg: 1280 }
---

# <Product> design system

## 1. Visual theme & atmosphere
- **Product:** <one sentence>
- **Character:** <2–3 concrete traits>
- **World:** <place / material / practice>
- **Moments:** <1–2 places allowed to be rich>
- **Signature:** <one small, repeatable detail>
- **Modes:** marketing = Persuade · app = Operate · docs = Read
- **Density:** <comfortable / default / compact, where>

## 2. Color palette & roles
| Token | Light | Dark | Role | Contrast |
|---|---|---|---|---|
| text | | | primary content | ≥ 7:1 on bg |
| text-secondary | | | supporting | ≥ 4.5:1 |
| accent | | | primary actions, links, selection | ≥ 4.5:1 as text |
Rules: accent ≤ ~5% of a screen; status always with icon/text; no hue gradients; no raw colors in components.

## 3. Typography
| Role | Size / line-height | Weight | Tracking | Use |
|---|---|---|---|---|
| Caption | 12/16 | 400 | 0 | meta |
| Body | 14/20 (app) · 16/26 (marketing) | 400 | 0 | text |
| Label | 13/18 | 500 | 0 | form labels, nav |
| Title | 18/24 | 600 | −0.01em | section titles |
| Page title | 28/34 | 600 | −0.02em | one per page |
| Display | 56/60 | 600 | −0.03em | hero only |
Sentence case everywhere. Tabular numbers in tables, prices, counters. Why these faces: <reason>.

## 4. Components
- **Button** — variants: primary (one per view), secondary (outline), ghost, destructive, icon (aria-label + tooltip). Sizes sm 32 / md 36 / lg 44. States: hover (tone step), focus-visible (2px ring, 2px offset), active (scale .97), disabled, loading (keeps width).
- **Input** — label above, 1px border-strong, 16px text on mobile, error = icon + text + aria-invalid.
- **Card** — only for distinct objects; border OR shadow; radius lg; never nested.
- **Navigation** — <sidebar/top bar spec>.
- **Table** — horizontal rules, sticky header, numbers right + tabular.
- **Dialog / Sheet / Toast / Tooltip** — <specs>.

## 5. Layout
Grid <12 col, 24 gap>; container <1280>; app shell sidebar <256>, header <56>, content padding <24>; section spacing <values>; more space above headings than below.

## 6. Depth & elevation
whitespace → hairline → tinted well → card → floating (shadow-float). Dark: lightness steps + hairlines. z-index: base 0 · dropdown 100 · sticky 200 · overlay 400 · modal 500 · toast 600 · tooltip 700.

## 7. Do's and don'ts
- Do: <product-specific rules>
- Don't: gradient text · eyebrow labels above headings · emoji icons · nested cards · glow shadows · `transition: all` · invented numbers · <add your own>

## 8. Responsive behavior
Breakpoints <…>; phone: <nav pattern>, tables <strategy>, primary action <placement>; touch targets ≥ 44px; hover only on fine pointers.

## 9. Agent prompt guide
- Read this file before UI work; reuse components in `<path>`.
- Accent only for primary action and current state.
- Use tokens; no raw values; spacing from the scale.
- Check light + dark, 390 + 1440, keyboard, reduced motion before finishing.
- Never invent product facts; see PRODUCT.md.
