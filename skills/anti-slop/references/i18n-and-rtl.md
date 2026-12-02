# Internationalization and RTL

> **TL;DR**
> - Budget +30–40% text length (German, Finnish, Russian run long); never fixed-width buttons or truncated labels by default.
> - Logical CSS properties everywhere (`margin-inline-start`, `text-align: start`, `inset-inline-end`), so RTL works by switching `dir`.
> - Format with `Intl.*`; plurals with `Intl.PluralRules`; never concatenate translated fragments.
> - Fonts must cover the scripts; no letter-spacing on Arabic/Indic scripts; increase line-height for scripts with tall marks.

## Contents
1. Text expansion · 2. Strings · 3. Formatting · 4. RTL · 5. Scripts & fonts · 6. Input & search · 7. Checklist

## 1. Text expansion
- English → German +30%, Russian +15–30%, Finnish/Greek long compounds; CJK shorter but needs larger size.
- Test with pseudo-localization (accented, +40% length) and real long strings ("Benachrichtigungseinstellungen", «Настройки уведомлений пользователя»).
- Buttons: min-width, padding, no fixed widths; allow two-line labels only in tiles, never in buttons.
- Navigation: plan for overflow ("More" menu) when translated labels don't fit.

## 2. Strings
- Full sentences as translation units with placeholders (`{count} files selected`), never `"You have " + n + " items"`.
- ICU MessageFormat for plurals/gender/select.
- No text in images; no meaning carried by word order in the layout.
- Context notes for translators (button vs title, length limit).

## 3. Formatting
- Dates: `Intl.DateTimeFormat(locale, { dateStyle: 'medium' })`; time zones explicit for schedules; week start per locale.
- Numbers/currency: `Intl.NumberFormat(locale, { style: 'currency', currency })`; decimal and grouping separators vary (1,234.5 vs 1 234,5).
- Relative time: `Intl.RelativeTimeFormat`; lists: `Intl.ListFormat`; sorting: `Intl.Collator`.
- Plurals: `Intl.PluralRules` (Russian/Polish/Arabic have 3–6 forms).
- Names: one "Full name" field beats first/last for global audiences; initials via `Intl.Segmenter` (graphemes).
- Addresses and phones: international formats; don't validate to one country's pattern.

## 4. RTL
- `<html dir="rtl" lang="ar">`; use `dir="auto"` for user-generated content.
- Logical properties: `margin-inline`, `padding-inline-start`, `border-inline-start`, `inset-inline-end`, `text-align: start/end`. Tailwind: `ms-*`/`me-*`/`ps-*`/`pe-*`/`start-*`/`end-*`, `text-start`.
- Mirror: navigation order, back/forward arrows, progress direction, sliders, carousels, chevrons. Don't mirror: logos, media playback controls (usually), checkmarks, clocks, numbers, code.
- Mixed-direction text: isolate with `<bdi>` or `unicode-bidi: isolate`.
- Digits: Western vs Arabic-Indic per locale and user preference; don't mix in one view.
- Punctuation: use the script's punctuation (Arabic comma ، and question mark ؟).

## 5. Scripts & fonts
- Check coverage: Cyrillic, Greek, Vietnamese, Turkish, Arabic, Hebrew, Devanagari, Thai, CJK. Pair a Latin brand font with a well-matched script font; set `lang` so the browser picks proper glyph variants (e.g. Serbian vs Russian Cyrillic forms, CJK variants).
- No letter-spacing on Arabic, Devanagari, Thai (it breaks joining/clusters); no uppercase transforms on scripts without case.
- Line-height: Arabic/Persian/Urdu 1.6–1.8; Thai/Devanagari need room for marks; Vietnamese stacked diacritics must not clip.
- CJK: body ~16px+, line-height 1.7–1.8, avoid italics, use proper line-breaking (`word-break: keep-all` for Korean where appropriate, `line-break: strict` for Japanese).
- Persian/Arabic search: normalize ي/ی and ك/ک variants; preserve ZWNJ (U+200C).

## 6. Input & search
- IMEs: don't submit on Enter while composing; don't validate mid-composition.
- Search: diacritic-insensitive and case-insensitive matching (`Intl.Collator` with `sensitivity: 'base'`); transliteration for names where users expect it.
- Keyboards: `inputmode` and `lang` hints.

## 7. Checklist
- [ ] Pseudo-localized/long-string pass: nothing clips or overflows.
- [ ] Logical properties; `dir="rtl"` pass renders correctly with proper mirroring.
- [ ] All formatting via `Intl`; plurals correct for target languages.
- [ ] Fonts cover the scripts; no tracking on non-Latin scripts; diacritics not clipped.
- [ ] Translation units are full sentences with placeholders.
