# Quick reference (Lite mode)

> **TL;DR**
> - Self-sufficient cheat sheet for small tasks: one component, one screen, one fix, a quick review.
> - Contains the Floor, the top tells with one-line fixes, and the numbers you need. Load nothing else unless you hit a P0/P1 or the change spans more than one surface, then switch to Standard.
> - Defaults below are **starting values**. A real, coherent project design system (DESIGN.md, tokens, brand) always wins.

## 1. Before you touch anything (30 seconds)
1. Find existing tokens/components/DESIGN.md. Reuse them. Never fork a second button.
2. One-line direction: *"This is a ___ for ___; it should feel ___ and ___."* (Not: clean, modern, sleek, minimal, premium.)
3. Identify the surface mode: **Persuade** (marketing) · **Operate** (app/dashboard/admin) · **Read** (docs/articles) · **Experience** (portfolio/media) · **Native** (iOS/Android).

## 2. The Floor: never ship these
- Invented metrics, testimonials, logos, reviews, awards, features, compliance badges, "live" activity. Missing fact → visible slot or marked sample (never for proof); don't cut a block the visitor needs.
- Fake send / dead button / `href="#"` / fake progress / artificial delays.
- Text contrast < 4.5:1 (large text, icons, borders of inputs, focus rings < 3:1). Color as the only signal.
- No visible `:focus-visible`; `outline: none` without replacement; clickable `<div>`; icon button without accessible name; placeholder as label.
- Horizontal scroll at any width 320–1920. Button labels wrapping. Content under notch/home bar.
- Touch targets < 44px (web/iOS) / 48dp (Android) for primary controls; never < 24px.
- `transition: all`; animating width/height/top/left/margin; no `prefers-reduced-motion` path; auto-rotating content without pause; flashing > 3/s.
- Card inside card; thick (≥2px) border on a rounded container; emoji as icons; drawn browser/OS chrome; fake product mockups.
- Mobile inputs < 16px; `user-scalable=no`; `100vh` on mobile.
- Missing states for what you built: loading, empty, error, disabled, success (+ long content).
- Inverted dark mode; layout shift from unsized media.

## 3. Top tells → fix
| Tell | Fix |
|---|---|
| Indigo→violet gradient, gradient text, glows | One flat accent for actions; solid ink headings |
| Stock indigo/violet/blue-600 accent nobody chose | Accent from the product, the brand or the user's choice |
| Blobs, orbs, dot grids, grain, glass cards | Remove; solid surfaces; show the product |
| Eyebrow label above every heading | Delete; scale + spacing introduce sections |
| 3 equal cards with icon in tinted square | Show the most important thing fully; list/table/screenshot |
| Pill badge above hero, pulsing "live" dot | Only real, current status; flat dot + word |
| Centered template hero (pill, giant line, 2 buttons, blob) | Product-first or split hero; headline + one sentence + one action |
| Shadow + border + tint on everything | Whitespace → hairline → tinted well → card; border **or** shadow |
| Side-stripe cards, pills everywhere | Plain list; radius by size scale |
| Hype words, "not X but Y", triads, emoji bullets, em-dash rhythm | Concrete sentence with a noun, number or consequence |
| "Get started" / "Learn more" everywhere | Verb + object: "Start 14-day trial", "See pricing" |
| Tracked uppercase labels, 800 weights, serif-italic word | Sentence case, 2–3 weights, one voice |
| Hover scale on cards, bouncy easing, fade-in on every section | One subtle hover; ease-out; ≤ 1 entrance per page |
| KPI row + 4 charts answering nothing | Top 3 user questions; one dominant chart; deltas with comparison |
| Arbitrary values `mt-[13px]` | Snap to the spacing scale |
| Untouched shadcn/MUI defaults | Theme tokens: radius, color, type, density |

## 4. Numbers
**Spacing (4-based):** 4 8 12 16 20 24 32 40 48 64 80 96 128. Inside control 4–12 · related items 4–8 · groups 12–24 · sections 32–64 (app) / 80–128 (marketing). One-off values are suspects.

**Radius:** small (tags, checkbox, kbd) 4–6 · controls 6–10 · cards 12–16 · panels/sheets 16–20 · pills only for chips. Nested: `inner = outer − padding` (min 2–4).

**Elevation:** max 2 shadow tokens. Light: `0 1px 2px rgb(0 0 0 / .05)` small, `0 8px 24px rgb(0 0 0 / .08)` floating. Dark: lightness steps + hairlines instead of shadows. Hairline = ink at 6–15% opacity.

**Color:** tinted neutral ramp (no raw #000/#fff); 3 text roles (primary, secondary, muted ≥ 4.5:1 for meaningful text); 1 accent ≤ ~5% of screen; semantic success/warning/danger/info with text or icon; dark mode designed, not inverted.

**Type:** ≤ 2 families (+ mono for code). 2–3 weights (e.g. 400/500/600). Scale ratio 1.2 (app) – 1.25/1.333 (marketing), 6–8 sizes.
| Role | App (Operate) | Marketing (Persuade) |
|---|---|---|
| Caption/label | 12–13 / 16–18 | 13–14 / 20 |
| Body | 14–15 / 20–22 | 16–18 / 1.5–1.65 |
| Section title | 16–20 | 28–40 |
| Page title | 22–32 / 1.15–1.25 | none |
| Hero | none | 44–72 desktop, 34–44 phone, lh 1.0–1.1 |
Tracking: 0 below 16px; −0.01 to −0.02em at 24–40px; −0.02 to −0.03em above 40px; floor −0.04em. Measure 45–75ch (`max-width: 65ch`). `text-wrap: balance` headings, `pretty` body. `tabular-nums` on changing numbers/tables. Sentence case everywhere.

**Controls:** height app 32 (compact) / 36 (default) / 40–44 (touch); marketing 44–52. Hit area ≥ 44px on touch. One primary button per view. Input text 16px on mobile.

**Layout:** app shell sidebar 240–280, header 56–64, content padding 24–32, content cap 1440–1600. Marketing container ~1200–1280, gutters grow at 1920. Hero headline + one sentence + primary action visible at 1280×800. ~80 words per screen in marketing.

**Breakpoints to check:** 320 · 390 · 768 · 1024 · 1440 · 1920 (+200% zoom).

**Motion:**
| Interaction | Duration |
|---|---|
| Press/hover/toggle | 100–160ms |
| Tooltip / small popover | 125–200ms |
| Dropdown / menu | 150–250ms |
| Modal / drawer / sheet | 200–400ms (≤ 500) |
| Page/hero entrance (once) | 400–800ms |
Easing: `--ease-out: cubic-bezier(0.23, 1, 0.32, 1)` (enter/exit) · `--ease-in-out: cubic-bezier(0.77, 0, 0.175, 1)` (on-screen movement) · `--ease-drawer: cubic-bezier(0.32, 0.72, 0, 1)`. Never `ease-in` for UI, no bounce by reflex. Exit = 60–75% of enter. Stagger 30–80ms, ≤ 6 items. Press `scale(0.97)`. Enter from `scale(0.95)` + `opacity 0`, never `scale(0)`. Popover `transform-origin` at trigger. Animate only `transform`, `opacity` (and `filter`/`clip-path` carefully). No animation for actions used 100+ times a day (command palette, shortcuts). Hover only under `@media (hover: hover) and (pointer: fine)`.

**Loading:** nothing < 150ms · spinner/inline progress after 150–300ms, shown ≥ 300ms · skeleton matching final layout for content · "still working" text after ~2s · real progress for > 10s.

**Accessibility:** WCAG 2.2 AA. Text 4.5:1, large 3:1, UI/focus 3:1. Focus ring ≥ 2px, offset 2px, instant. Targets ≥ 24px minimum, 44px recommended. One `h1`, no skipped levels. Native elements first.

## 5. Microcopy patterns
- Button: verb + object ("Create invoice", "Export CSV"). No period. Destructive names the object ("Delete project").
- Error: what happened + what to do ("Card declined. Try another card or contact your bank."). No "Oops", no blame, no codes alone.
- Empty: why it's empty + one action ("No invoices yet. Create your first invoice.").
- Confirmation: name the consequence ("Delete 'Q3 report'? This can't be undone."), or prefer undo.
- Numbers/dates via `Intl.*`; plurals via `Intl.PluralRules` ("1 member", "2 members"); absolute dates after ~7 days.

## 5b. Text (Lite)
- Start with the answer; cut openers ("It is important to note", «Важно отметить»), closers ("I hope this helps", «Надеюсь, это поможет») and empty importance claims.
- Every claim needs a noun, number or source. Never invent facts, quotes, sources or personal experience. Keep real uncertainty.
- Match genre and language; Russian follows Russian norms. Keep the author's voice and terms. No fake typos, slang or anecdotes.
- Pattern catalog and workflows: `references/writing/ai-writing-patterns.md`, `workflows/writing/audit.md`.

## 6. Finish check (Lite)
- [ ] Ran `node <skill>/scripts/slop-scan.mjs --brief <changed files>`; Floor findings fixed (or the scanner was unavailable, say so).
- [ ] Looked at the rendered result at one desktop and one phone width, or stated that rendering wasn't possible.
- [ ] Hover, focus-visible, active, disabled, loading states exist for touched controls.
- [ ] Keyboard path works; reduced motion handled.
- [ ] No invented content; copy passes the swap test.
- [ ] Reported: what changed, what was verified, what wasn't.

Escalate to **Standard** (load the workflow + matching references) if you found a P0/P1, the change spans more than one surface, or the user asked for an audit/redesign.
