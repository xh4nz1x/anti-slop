# Accessibility

> **TL;DR**
> - Target: **WCAG 2.2 AA** everywhere (one target, stated once).
> - Contrast: text 4.5:1, large text (≥ 24px, or ≥ 18.66px bold) 3:1, UI boundaries/icons/focus 3:1. Never color alone.
> - Native HTML first; custom widgets follow WAI-ARIA Authoring Practices exactly. No ARIA is better than wrong ARIA.
> - Keyboard: everything reachable and operable, focus visible (≥ 2px, 3:1, instant, not obscured), logical order, no traps.
> - Respect user settings: reduced motion, contrast, transparency, forced colors, text scaling to 200%, reflow at 320px.

## Contents
1. Perceivable · 2. Operable · 3. Understandable · 4. Robust · 5. Patterns · 6. User preferences · 7. Testing · 8. Checklist

## 1. Perceivable
- Text alternatives: meaningful `alt`; decorative images `alt=""`; icon buttons have accessible names; complex charts have summaries/data tables.
- Video: captions; audio: transcripts; no autoplay with sound.
- Structure: one `h1`, no skipped levels, landmarks (`header`, `nav`, `main`, `aside`, `footer`), lists as lists, tables with `<th scope>` and captions.
- Contrast measured for every text role, placeholder, disabled-with-meaning, links, focus rings, input borders, chart elements, in both themes.
- Don't convey info by color, shape, position or sound alone.
- Reflow at 320 CSS px without horizontal scroll (except data tables/maps); zoom to 200% without loss; text spacing overrides (1.4.12) don't break layout.
- Don't put text in images.

## 2. Operable
- Keyboard: Tab order = visual order; no positive `tabindex`; Enter/Space activate buttons; Esc closes overlays; arrow keys inside composite widgets (menus, tabs, listboxes, grids, radio groups).
- Focus visible: `:focus-visible { outline: 2px solid var(--color-focus); outline-offset: 2px; }`; ≥ 3:1 against adjacent colors; never removed without replacement; not hidden by sticky headers (2.4.11 Focus Not Obscured, use `scroll-padding-top`).
- Skip link to main content on sites with repeated navigation.
- Target size (2.5.8): ≥ 24×24 CSS px or sufficient spacing; recommended 44×44 for touch.
- Dragging (2.5.7): every drag action has a single-pointer alternative (buttons, menus).
- Timing: adjustable/extendable time limits; pause/stop/hide for moving content > 5s; no more than 3 flashes/s.
- Pointer cancellation: activate on up-event (or allow abort) for destructive actions.
- No keyboard traps (dialogs contain focus intentionally and release on close).

## 3. Understandable
- `lang` on `<html>` and on passages in other languages.
- Consistent navigation and identification across pages (same icon = same meaning).
- Labels and instructions for inputs; errors identified in text with suggestions; prevent errors for legal/financial/data-deleting actions (review, confirm, undo).
- Redundant entry (3.3.7): don't make users re-enter info already provided in the same process.
- Accessible authentication (3.3.8): no cognitive tests only; allow paste and password managers; support passkeys/magic links.
- Consistent help (3.2.6): help/contact in the same place across pages.
- No unexpected context changes on focus or input.

## 4. Robust
- Valid, semantic HTML; name, role, value exposed for all controls.
- Status messages announced without moving focus: `role="status"`/`aria-live="polite"` for "Saved", toasts, result counts; `role="alert"` only for urgent errors. Don't announce "Loading…" repeatedly; use `aria-busy` and `<progress>`.
- Dynamic content: update `aria-expanded`, `aria-selected`, `aria-pressed`, `aria-current`, `aria-invalid` as state changes.

## 5. Patterns
| Widget | Key requirements |
|---|---|
| Button | `<button>`; toggle uses `aria-pressed`; icon-only has `aria-label` |
| Link | `<a href>`; descriptive text; not for actions |
| Dialog | native `<dialog>` + `showModal()` (gives inert background, focus containment, Esc, top layer); label via heading; return focus to trigger |
| Disclosure | `<details>/<summary>` or button with `aria-expanded` + `aria-controls` |
| Menu button | APG menu pattern; arrow keys; typeahead; Esc returns focus |
| Tabs | `tablist/tab/tabpanel`, arrows move, automatic or manual activation consistently |
| Combobox | APG combobox (editable + listbox popup); `aria-activedescendant` |
| Tooltip | on hover **and** focus; dismissible with Esc; hoverable; not essential info |
| Toast | live region polite; persistent if it contains an action needed to proceed |
| Carousel | pause control; slide labels; not auto-advancing by default |
| Data table | real `<table>`; sortable headers expose `aria-sort` |
| Form errors | `aria-invalid`, `aria-describedby`, error summary with links |

## 6. User preferences
- `prefers-reduced-motion`: fewer/gentler animations (see `motion.md`).
- `prefers-contrast: more`: stronger borders, darker secondary text.
- `prefers-reduced-transparency`: solid surfaces instead of blur.
- `forced-colors: active`: use system colors; ensure boundaries exist as real borders/outlines (box-shadows disappear); don't override with `forced-color-adjust: none` unless necessary.
- `prefers-color-scheme`: both themes accessible.
- OS text scale: `rem` units; layouts reflow; native apps support Dynamic Type/font scale up to 200%.

## 7. Testing
- Automated: axe-core (or Lighthouse a11y), catches ~30–40% of issues; don't suppress rules to get green. `render-check.mjs` runs axe-core automatically when the package resolves from the project or a global install (WCAG 2.x A/AA tags) and says so when it is skipped; `--no-axe` turns it off. Treat violations as findings, and a clean run as a floor.
- Keyboard pass: Tab through the whole flow; operate every control; check focus visibility and order.
- Screen reader smoke test: VoiceOver (macOS/iOS), NVDA (Windows), TalkBack (Android) on the main task.
- Zoom 200% and 320px width; text spacing bookmarklet; forced colors emulation; reduced motion emulation.
- Contrast with a tool, not by eye.

## 8. Checklist
- [ ] Contrast measured for all text roles and UI boundaries in both themes.
- [ ] Keyboard: reachable, operable, visible focus, logical order, no traps, focus not obscured.
- [ ] Names/roles/states correct; native elements first; APG for custom widgets.
- [ ] Headings and landmarks structured; `lang` set.
- [ ] Forms: labels, errors in text, linked, preserved input.
- [ ] Targets ≥ 24px (44 recommended); drag alternatives exist.
- [ ] Preferences honored: motion, contrast, transparency, forced colors, text scaling.
- [ ] Automated scan clean without suppressions; manual checks done (state which).
