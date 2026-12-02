# Components

> **TL;DR**
> - Every interactive component ships with its states: default, hover, focus-visible, active/pressed, disabled, loading, error, selected/checked (where relevant), plus long content and both themes.
> - Buttons: one primary per view; hierarchy primary → secondary → tertiary/ghost → link; destructive is separate; verb + object labels; loading keeps width.
> - Native elements first (`<button>`, `<a>`, `<dialog>`, `<details>`, `popover`, `<select>`); custom widgets follow WAI-ARIA APG exactly.
> - Cards only for distinct, independently actionable units. Never a card in a card.

## Contents
1. State matrix · 2. Buttons · 3. Links · 4. Inputs & fields · 5. Selection controls · 6. Menus & selects · 7. Tabs & segmented controls · 8. Dialogs, sheets, drawers, popovers · 9. Tooltips · 10. Toasts & banners · 11. Cards & lists · 12. Badges, chips, tags · 13. Avatars · 14. Navigation · 15. Tables (see dashboards) · 16. Command palette · 17. Pagination & infinite lists · 18. Component review checklist

## 1. State matrix
| State | Requirement |
|---|---|
| Default | clear affordance (it looks interactive) |
| Hover | one subtle signal (bg step ~4–8% or border darken); only under `(hover: hover) and (pointer: fine)` |
| Focus-visible | ring ≥ 2px, ≥ 3:1 contrast, `outline-offset: 2px`, instant (no transition), not clipped by `overflow` |
| Active/pressed | `scale(0.97–0.98)` or 1px down / darker step, 100–160ms |
| Disabled | native `disabled`, reduced emphasis (opacity ~0.5 or muted tokens), `cursor: not-allowed`; explain why if not obvious |
| Loading | inline spinner/progress, label stays or changes to "Saving…", width preserved, re-submit blocked, `aria-busy` |
| Error | color + icon + text, `aria-invalid`, message linked by `aria-describedby` |
| Selected/checked | not color-only: check, weight, indicator bar, `aria-selected`/`aria-pressed`/`aria-current` |
| Long content | wraps or truncates by policy (see edge cases); never overflows |
Test in both themes and at 200% zoom.

## 2. Buttons
**Hierarchy**
| Variant | Use | Visual |
|---|---|---|
| Primary | the one main action in a view | filled accent, accent-contrast text |
| Secondary | alternative actions | outline (hairline-strong) or tonal (surface step) |
| Tertiary / ghost | low-emphasis, toolbars | text + hover bg |
| Link | navigation inside text | underline/accent text |
| Destructive | irreversible actions | danger color; filled only in the confirm step |
| Icon | compact toolbars | square, `aria-label`, tooltip |
Max one primary per view (or per independent card, e.g. pricing tiers). Max two actions side by side; more go into a menu.

**Sizes**
| Size | Height | Padding-x | Font | Icon |
|---|---|---|---|---|
| sm | 28–32 | 10–12 | 13 | 16 |
| md (default app) | 36 | 14–16 | 14 | 16–18 |
| lg (touch / marketing) | 44–48 | 18–24 | 15–16 | 20 |
| xl (hero only) | 52 | 24–28 | 16–17 | 20 |
Touch: hit area ≥ 44px even if visual is smaller (padding or pseudo-element). Icon gap 6–8px. Icon-only buttons are square.

**Rules**
- Labels: verb + object, sentence case, no period, never wrap (`white-space: nowrap`; shorten copy; min-width not fixed width).
- No gradients, glows, shine sweeps, shadows for "pop". Hover = one tone step (~6–14% toward ink), press = scale 0.97 or 1px down.
- Loading: keep width, show spinner in place of icon or before label, disable, announce politely.
- Full width on phones for primary form submit; otherwise natural width.
- Order: in dialogs follow platform (macOS/iOS: primary right; Windows: primary left is common) — be consistent across the product; destructive never the default-focused button.
- Don't disable submit without explanation; prefer enabled + validation message.
- `type="button"` for non-submit buttons inside forms.
- Split buttons/dropdown buttons: clear separation, separate accessible names.

```css
.btn { height: var(--control-h); padding: 0 16px; border-radius: var(--radius-md);
  font: 500 14px/1 var(--font-sans); display: inline-flex; align-items: center; gap: 8px;
  white-space: nowrap; transition: background-color 150ms var(--ease-out), transform 120ms var(--ease-out); }
.btn:focus-visible { outline: 2px solid var(--color-focus); outline-offset: 2px; }
.btn:active:not(:disabled) { transform: scale(0.97); }
@media (hover: hover) and (pointer: fine) { .btn-primary:hover { background: color-mix(in oklab, var(--color-accent) 88%, black); } }
.btn:disabled { opacity: .5; cursor: not-allowed; }
@media (prefers-reduced-motion: reduce) { .btn:active { transform: none; } }
```

## 3. Links
- Distinguishable without color in body text (underline). `text-underline-offset: 0.15–0.2em`, thickness ~1px.
- Link text says where it goes ("Read the API reference", not "click here"). No arrows glued to every link as decoration.
- External/download links indicate it (icon + text or file size).
- Buttons act, links navigate. Don't style links as buttons unless they're primary navigation CTAs.

## 4. Inputs & fields
- Visible label above (or left in dense forms); placeholder only as example.
- Height = control height; border 1px strong token (≥ 3:1 if it's the only boundary); constant border width across states (no layout jump); focus ring as outline, not border change only.
- 16px text on mobile. Correct `type`, `inputmode`, `autocomplete`, `enterkeyhint`, `autocapitalize`, `spellcheck`.
- Help text below in secondary color; error replaces/augments it with icon + text.
- Prefix/suffix (currency, units) inside the field, not as placeholder.
- Textareas: auto-grow (`field-sizing: content` where supported) with max height; show counter near the limit only.
- Search: `type="search"`, clear button, shortcut hint as keycap if one exists.

## 5. Selection controls
- Checkbox: multiple independent choices; supports indeterminate. Radio: one of few (≤ 5–7) visible options. Switch: immediate on/off setting with instant effect (not in forms that need submit). Segmented control: 2–5 mutually exclusive views/modes.
- Labels clickable; hit area ≥ 24px (44 on touch); `accent-color` for native theming.
- Never a switch for actions ("Delete") or for choices needing submit.

## 6. Menus & selects
- Native `<select>` for simple choices (best on mobile). Combobox (APG) for search + many options. Menu button for actions.
- Menu items: icon (optional, consistent) + label + shortcut keycap right-aligned; destructive items separated at the bottom.
- Keyboard: arrows, Home/End, typeahead, Esc closes, focus returns to trigger.
- Position with anchor positioning or a proven library; flip at edges; never clipped by overflow containers (use top layer/popover).
- Open 150–200ms ease-out from trigger origin; close faster; no animation if opened by keyboard repeatedly.

## 7. Tabs & segmented controls
- Tabs switch views of the same object; not for navigation between pages (use nav) and not for sequential steps (use stepper).
- Active indicator: underline/bar or surface, not color alone. `role="tablist"`, arrow-key navigation, `aria-selected`.
- Indicator slide 200–250ms ease-out-ish; content swaps without big motion.
- Don't hide critical info in non-default tabs; persist selected tab in URL when meaningful.

## 8. Dialogs, sheets, drawers, popovers
| Need | Use |
|---|---|
| Interrupt for decision / protect focus | modal `<dialog>` (`showModal()`) |
| Transient, light-dismiss UI (menus, pickers) | `popover` |
| Inline disclosure | `<details>` / accordion |
| Contextual editing alongside content | side panel/drawer (non-modal where possible) |
| Mobile secondary tasks | bottom sheet with detents, drag to dismiss, visible close |
Rules: title states the task; focus moves in, is contained, returns to trigger; Esc and backdrop close (except unsaved destructive contexts — then confirm); scroll lock on body; max-width ~480–640 for forms; never a dialog on page load; never nested dialogs. Modal enter 200–300ms from `scale(0.96)`+fade, center origin; exit faster. Drawers slide with `--ease-drawer`.

## 9. Tooltips
- For names of icon buttons and supplementary info only; never essential content or interactive elements inside.
- Show on hover after ~500–700ms and on focus immediately; once one is open, adjacent ones open instantly (no delay, no animation).
- 125–200ms fade/scale from 0.97; position near trigger, flip at edges; Esc dismisses; doesn't hide on hover over itself (WCAG 1.4.13).
- Not on touch-only UIs as the only way to get info.

## 10. Toasts & banners
- Toasts: background results, short, with object + optional Undo/View; bottom (mobile) or bottom-right/top-right (desktop) consistently; stack max 3; pause timers on hover/focus and when tab hidden; `role="status"` (polite).
- Errors that need action → inline or persistent banner, not a vanishing toast.
- Banners: system-wide state (offline, trial ending, maintenance); dismissible unless critical; one at a time.

## 11. Cards & lists
- Card = a distinct object with its own actions (a project, a product, a file). If it's just a group of content, use spacing/dividers instead.
- Whole-card click target: one link covering the card (`::after` stretched link), secondary actions above it; hover = one signal (border darken or 2px lift), not scale + shadow + glow.
- Vary card sizes by importance; equal grids for genuinely equal items only.
- Lists: rows with hairline separators, consistent leading element (avatar/icon/checkbox), primary text + secondary text + trailing meta/action.

## 12. Badges, chips, tags
- Badge = status or count; one per object ideally. Text + color, sentence case, 12–13px, radius small or full, no glow, no pulse.
- Counts: quiet text or small neutral chip, not glowing pills; "99+" cap.
- Chips (filters): toggle state visible beyond color (check icon); removable chips have an accessible "Remove X" button.
- No decorative "NEW/HOT/PRO" stacks.

## 13. Avatars
- `flex-shrink: 0`; fixed square sizes (20/24/32/40/48); image with initials fallback; initials via `Intl.Segmenter` (grapheme-safe for emoji and diacritics); consistent color derived from user id, not random per render.
- Stacks: max 3–5 + "+12".

## 14. Navigation
- Web app: sidebar (240–280, collapsible to 56–72 rail) for 5+ sections; top bar for ≤ 5. Active item = surface step + weight/indicator; nav rows 32–36 tall.
- Marketing: 4–6 nouns, one line, never wraps; login as text link; one CTA.
- Mobile web: bottom tab bar (3–5) for apps; full-screen sheet menu with 48–56px rows for sites.
- Breadcrumbs for deep hierarchies; page title always present.
- `aria-current="page"` on the active link.

## 16. Command palette
- ⌘K / Ctrl K; opens instantly (no animation — used many times a day); fuzzy search; recent items; grouped results with shortcut hints; Enter runs, Esc closes; empty state suggests commands.

## 17. Pagination & infinite lists
- Pagination for tables and tasks that need position ("page 3 of 12", total count). Infinite scroll for feeds; keep footer reachable; restore position on back.
- "Load more" is a good default compromise. Virtualize long lists (> ~200 rows).

## 18. Component review checklist
- [ ] Uses existing tokens and the project's component, not a fork.
- [ ] All states from §1 implemented and visible in both themes.
- [ ] Keyboard: reachable, operable, focus visible, logical order; APG pattern followed for custom widgets.
- [ ] Accessible name, role, value; labels connected.
- [ ] Touch target ≥ 44px (min 24px) with spacing.
- [ ] Long content, empty content, RTL, 200% zoom don't break it.
- [ ] Motion: named properties, ≤ 250ms, reduced-motion path.
- [ ] No decorative extras: glow, gradient, pulse, nested card, side stripe.
