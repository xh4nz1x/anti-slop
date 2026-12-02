# Edge cases and stress test

> **TL;DR**
> - Demo data hides bugs. Feed every rendered field its worst case: long, short, empty, odd scripts, emoji, huge numbers, 0/1/many, slow, failed, forbidden.
> - Truncation policy: wrap identifying text, end-truncate metadata, middle-truncate filenames/emails/URLs, clamp previews, **never truncate numbers or dates**.
> - Check at the real container width, 320px, the widest layout, 200% zoom, dark mode, RTL.
> - Report before fixing: `# · Severity (Broken/Ugly/Fragile) · Field · Value · What happens · Fix`.

## Contents
1. Method · 2. Worst-case data catalog · 3. Environment matrix · 4. Failure signatures → fixes · 5. Truncation policy · 6. Report format

## 1. Method
1. Map every rendered field: source, type, schema limit, optional or required, who controls it (user/admin/system).
2. Build a worst-case fixture and a dev-only data switcher: **Demo · Worst case · Empty · One · 1,000 rows · Error · Loading**.
3. Render each state in the environment matrix (§3).
4. Record failures before fixing; then fix by signature (§4); re-run.
5. Say which findings were verified visually and which were inferred from code.
Use reserved test domains (`example.com`, `example.org`, `.test`) for fake emails/URLs.

## 2. Worst-case data catalog
**People & names**
- Long: `Aleksandra Wiśniewska-Kowalczyk`, `María José de la Cruz y Fernández`, `Christopher Alexander Montgomery III` (initials logic)
- Short: `Jo`, `J`, a single character
- Diacritics/scripts: `Ólafur`, `Đặng Thị Ngọc Hân` (stacked marks), `王秀英`, `محمد عبد الله` (RTL), `Владимир Константинопольский`
- Case/format: lowercase `dana`, extra spaces, leading/trailing whitespace, missing name
- Emoji: `🦊 Fox` (`charAt(0)` returns half a surrogate pair), `👩🏽‍💻` (ZWJ sequence)
**Emails, URLs, IDs, files**
- `bartholomew.fitzgerald@northwind-industries-holdings.example.com`, `a@b.co`, `anna+billing@example.com`
- Deep subdomains, URL with a 300-char query string, a UUID, a 40-char hash
- `Q3 Board Deck — FINAL (revised) v12 [approved by legal].pdf`, `IMG_20240312_184512_HDR.jpg`, no extension
**Labels & copy**
- Long job title ("Senior Vice President, Global Strategic Partnerships & Alliances"), long badge ("Invitation expired 12 days ago")
- `Benachrichtigungseinstellungen`, French +30%, Russian long words
- 12 tags; one 60-character tag
- Empty or "Untitled"; `<script>alert(1)</script>`, `&amp;`, `**bold**` (escaping/markdown), embedded newlines, 2,000-character description
**Numbers & money**
- 0, 1 ("1 members" bug), 7, 1,284, 1,000,000, 9,999,999,999
- `$12,345,678.90`, negative (−42.5), `0.1 + 0.2`, percentages 142% and −3%, null/NaN/undefined
- Locale: de-DE `1.234,5` vs en-US `1,234.5`; currencies with 0 or 3 decimals (JPY, KWD)
- Live-changing values (need `tabular-nums`)
**Collections**
- 0 items, 1 item, exactly one page, one page + 1, 1,000+ items, one item 10× larger than others, duplicates/identical names
**Time**
- Now ("0 seconds ago"), relative-time thresholds, future dates, 1970-01-01, 2038+, timezone day boundaries, DST changes, durations of 1,284 hours
**Media**
- Avatar 404, no avatar, 4000×200 and 200×4000 images, transparent dark logo on dark mode, slow-loading images (no `aspect-ratio` → shift), broken video
**States**
- Loading forever, raw API error text, partial data, every enum value at once (all statuses), no permission, plan limit reached, the current user appears in a list ("You"), deleted/archived references
**Input**
- Paste of 10,000 characters, emoji and RTL in inputs, IME composition, autofill styling, password managers

## 3. Environment matrix
- Container widths: real slot width, 280px sidebar, 320px, 2560px
- Zoom 200%; OS text size max; text-spacing override (WCAG 1.4.12)
- Light and dark; forced colors; reduced motion
- `dir="rtl"`; a long-string locale
- Touch-only (no hover): hover-only "…" menus disappear
- Slow 3G/offline; CPU throttled
- Keyboard only; screen reader

## 4. Failure signatures → fixes
| Symptom | Likely cause | Fix |
|---|---|---|
| Avatar squished next to long text | flex shrink | `flex-shrink: 0` on avatar |
| Text overflows flex/grid child | min-width auto | `min-width: 0` / `minmax(0, 1fr)` |
| Long token breaks layout | no wrap opportunity | `overflow-wrap: anywhere` (not `word-break: break-all` on prose) |
| Icon misaligned when text wraps | `align-items: center` | `align-items: flex-start` + optical offset |
| Initials show `?` or half emoji | `charAt(0)` | `Intl.Segmenter` graphemes |
| "1 members" | string concat | `Intl.PluralRules` |
| Numbers jitter | proportional figures | `tabular-nums` |
| Button label wraps/clips | fixed width | `min-width` + nowrap + shorter copy |
| Diacritics clipped | tight line-height/overflow | more leading, no `overflow: hidden` on text |
| Layout jumps when image loads | no dimensions | `aspect-ratio` / width+height |
| Menu unreachable on touch | hover-only | visible button or long-press + visible alternative |
| Dates wrong day | timezone | store UTC, display in user TZ, explicit TZ for events |
| HTML rendered as text / injected | escaping | escape by default; sanitize rich text |

## 5. Truncation policy
| Content | Policy |
|---|---|
| Identifying text (names, titles) | wrap (2 lines max in dense lists, then end-truncate with full value on hover/focus) |
| Metadata (descriptions, secondary info) | end-truncate (single line) |
| Filenames, emails, URLs, paths | middle-truncate (keep extension/domain) |
| Card/list previews | clamp 2–3 lines |
| Numbers, dates, money, IDs users compare | never truncate; reflow layout instead |
Always expose the full value (tooltip, title, detail view) and keep it accessible.

## 6. Report format
| # | Severity | Field | Value | What happens | Fix |
|---|---|---|---|---|---|
| 1 | Broken | Project name | 2,000-char name | pushes actions off-screen at 390px | clamp 2 lines + `min-width: 0` |
Severity: **Broken** (unusable, data hidden, action unreachable) · **Ugly** (works, looks wrong) · **Fragile** (works now, breaks with plausible data).
