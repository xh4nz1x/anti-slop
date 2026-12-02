# Typography

> **TL;DR**
> - Choose faces for the product's character and test them with real copy; a popular font chosen on purpose is fine, an unchosen default is not.
> - ≤ 2 families (+ mono for code), 2–3 weights, a 6–8 step scale, sentence case, tracking 0 below 16px, measure 45–75ch.
> - Hierarchy from size and space, not from caps, gradients, italics or 900 weights.
> - `tabular-nums` for numbers that change or align; `text-wrap: balance` for headings; load fonts without layout shift; check language coverage (Cyrillic, Greek, Vietnamese, CJK, RTL).

## Contents
1. Choosing faces · 2. Pairing · 3. Scales · 4. Weight · 5. Tracking & leading · 6. Measure & wrapping · 7. Numbers · 8. Case & emphasis · 9. Loading · 10. Language coverage · 11. Native platforms · 12. Checks

## 1. Choosing faces
Write down why. Test 2–3 candidates with the actual headline, a paragraph, a table and a button.
| Character | Free options to test (not prescriptions) |
|---|---|
| Precise / technical | IBM Plex Sans, Geist, Inter (with intent: tighter display, tabular figures), Söhne-like grotesks, JetBrains Mono / IBM Plex Mono for code |
| Warm / human | Instrument Sans, DM Sans, Figtree, Source Sans 3, Nunito Sans; text serif for reading: Newsreader, Source Serif 4, Literata |
| Editorial | Newsreader, Fraunces, Instrument Serif, Playfair (display only), with a neutral sans for UI |
| Industrial / utilitarian | Space Grotesk, Archivo, Barlow, Familjen Grotesk, Chivo |
| Playful | Bricolage Grotesque, Sora, Outfit, Recoleta-like soft serifs |
| Native feel | system stack (`-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, …`) — correct for app UIs that should feel native |
Rules: display serif never on labels/buttons/dense UI. A system font as *display* voice (Impact, Arial Black) reads as fallback. Monospace only for code, keys, IDs, measurements.

## 2. Pairing
- One family with good weights often beats two.
- If pairing: contrast in structure (serif display + sans text, or grotesk + humanist), similar x-height, shared proportions. Max one display face + one text face.
- Never three voices on one page (sans body + mono labels + serif italic heading word).

## 3. Scales
- Ratio 1.125–1.2 for dense apps, 1.25 for general product, 1.333 for marketing/editorial. Base 16px (14–15px body acceptable in Operate mode).
- 6–8 sizes total. Example product scale: 12 · 13 · 14 · 16 · 18 · 22 · 28 · 36. Marketing: 14 · 16 · 18 · 22 · 28 · 40 · 56 · 72.
- Fluid display: `font-size: clamp(2.25rem, 1.4rem + 3.2vw, 4.5rem)` — never bare `vw` (breaks zoom). Sizes in `rem`.
- Hero headline length → size: ≤ 20 chars full display; 21–50 display; 51–90 smaller display or split; > 90 rewrite.
- Display max ~6rem; beyond that it's a poster, decide deliberately.

## 4. Weight
- 2–3 weights. Product UI: 400 / 500 / 600. Marketing: can use contrasting extremes (300 + 600, 400 + 700) if the face supports it.
- No 800–900 by reflex. Bold body paragraphs = no hierarchy.
- Variable fonts: use specific values (e.g. 450, 550) consistently — tokens, not ad-hoc.

## 5. Tracking & leading
| Size | Tracking | Line-height |
|---|---|---|
| ≤ 13px labels | 0 to +0.01em | 1.3–1.45 |
| body 14–18px | 0 | 1.45–1.65 (prose 1.5–1.7) |
| 20–32px | −0.01 to −0.02em | 1.2–1.3 |
| 40px+ display | −0.02 to −0.03em (floor −0.04em) | 1.0–1.12 |
Uppercase (if used) needs +0.02–0.06em and ≥ 12px. Leading moves inversely with size. Arabic/Devanagari/Thai need more leading (1.6–1.8) and **no** letter-spacing.

## 6. Measure & wrapping
- Prose 45–75ch (`max-width: 65ch`). UI descriptions can be shorter.
- `text-wrap: balance` on headings and short centered text; `text-wrap: pretty` on paragraphs. Don't apply to `*`.
- Hyphenation `hyphens: auto` with correct `lang` for narrow columns in languages with long words (German, Russian, Finnish).
- No fixed heights on text containers (WCAG 1.4.12: must survive line-height 1.5, paragraph spacing 2em, letter 0.12em, word 0.16em).
- Long tokens (URLs, emails, IDs): `overflow-wrap: anywhere` in constrained places; never `word-break: break-all` on prose.

## 7. Numbers
- `font-variant-numeric: tabular-nums` for tables, prices, timers, counters, stats. Proportional (`oldstyle-nums` optional) in prose.
- Format with `Intl.NumberFormat`, `Intl.DateTimeFormat`, `Intl.RelativeTimeFormat`; one format per product.
- Right-align numeric columns; align decimals; units in header or consistent suffix.
- Use the true minus (−), thin spaces where the locale wants them (`Intl` handles it).

## 8. Case & emphasis
- Sentence case for headings, buttons, labels, nav, table headers.
- No tracked uppercase labels as a section device; no small caps labels at ≤ 15px.
- Emphasis: weight or rewording. Not gradient, not marker highlight, not a serif italic word in a sans heading.
- Italic for quotes, titles of works, foreign terms.
- Typographic punctuation: curly quotes (“ ” / « » in Russian / „ “ in German), real ellipsis (…), proper dashes per language norms, non-breaking spaces before units and after short prepositions where the language expects it (Russian: «в», «и», «с» etc.).

## 9. Loading
- ≤ 2 families, ≤ 4 files on the critical path; WOFF2; subset by language (`unicode-range`).
- `font-display: swap` (or `optional` for non-critical); preload the one critical file.
- Metric-matched fallback (`size-adjust`, `ascent-override`, `descent-override`) to avoid layout shift.
- `font-synthesis: none` to prevent fake bold/italic; load the actual styles you use.
- Self-host when privacy or performance matters.

## 10. Language coverage
- Check every face for the product's scripts: Cyrillic (many "free" display faces lack it or have poor Cyrillic), Greek, Vietnamese diacritics, Turkish dotted/dotless i.
- Diacritics must not clip: line-height and container padding must allow stacked marks (`Đặng Thị Ngọc Hân`).
- CJK: system fonts are usually right; don't force Latin display faces on CJK text; no letter-spacing.
- RTL: mirror alignment with logical properties; numerals per locale.

## 11. Native platforms
- iOS: SF Pro (system), Dynamic Type text styles (Large Title 34, Title 1 28, Title 2 22, Title 3 20, Headline 17 semibold, Body 17, Callout 16, Subhead 15, Footnote 13, Caption 12/11). Support text size changes.
- Android: Roboto/system or brand font via Material type roles (Display/Headline/Title/Body/Label, each L/M/S; Body Large 16sp, Body Medium 14sp, Label Large 14sp). Use `sp`, respect font scale up to 200%.
- Custom brand fonts are fine — keep platform scale semantics and dynamic sizing.

## 12. Checks
- [ ] Every family/weight is intentional and loaded (no synthetic).
- [ ] ≤ 8 sizes, ≤ 3 weights, ≤ 2 families (+ mono for code).
- [ ] Body ≥ 16px (marketing/reading) or ≥ 14px (dense app); nothing < 11px; inputs 16px on mobile.
- [ ] No tracking below 16px; display tracking within −0.02 to −0.04em.
- [ ] Measure ≤ 75ch; headings balanced; no orphans in hero.
- [ ] Numbers tabular where they align or change.
- [ ] Scripts the product serves render with real glyphs.
