# Dashboards, admin panels, data

> **TL;DR**
> - Start from the user's top 3 questions and the decisions they make, not from "KPI row + 4 charts".
> - One dominant view (≥ 2/3 width); stat cards = label + figure + delta with comparison; charts with units, period, source.
> - Tables are the workhorse: right-aligned tabular numbers, left text, sticky header, horizontal rules, sort/filter state visible and in the URL, density options, bulk actions, responsive strategy.
> - Chrome stays neutral; color encodes meaning (status, series, selection). Density is fine when aligned.
> - Real or clearly labelled sample data only. A pretty dashboard of fake numbers is the strongest slop signal in apps.

## Contents
1. Questions first · 2. Dashboard layout · 3. Stat cards · 4. Charts · 5. Tables · 6. Filters, search, sort · 7. Bulk actions · 8. Detail views & editing · 9. Admin & settings · 10. Roles, audit, safety · 11. Empty/loading/error for data · 12. Checklist

## 1. Questions first
Write down: who opens this screen, how often, what they're checking, what they do next. Each widget must answer a question and link to the next action (drill-down, filter, export, fix).
If a widget answers nothing, remove it. A dashboard with 3 useful widgets beats 12 decorative ones.

## 2. Dashboard layout
- Page header: title, period selector, primary action. Filters that apply to the whole page live here and show their state.
- Row 1: 3–4 stat cards (same height) — only metrics that change decisions.
- Main chart spans ≥ 2/3 of content width, ~280–360px tall; supporting widgets smaller.
- Then: a table or list of items needing attention (overdue, failing, top movers) — usually more useful than another chart.
- Grid with clear hierarchy; vary widget sizes by importance; don't make everything equal.
- Each widget: title as the question or metric name, period, last-updated time, overflow menu (export, view details).
- Refresh: show "Updated 2 min ago"; manual refresh; avoid jumpy live updates.

## 3. Stat cards
- Contents: label (sentence case, secondary color) → figure (large, `tabular-nums`) → delta with direction, sign and comparison ("+12% vs last month"), optionally a target.
- No decorative sparklines, rings, mini-bars or icons in tinted squares. Add a sparkline only when the trend is the point, with an accessible summary.
- Delta color: green/red only where up=good is unambiguous; costs and errors invert it; add arrow/sign for color-blind users.
- Units and aggregation explicit (MRR vs revenue, gross vs net, unique vs total).
- Click → drill into the underlying list.

## 4. Charts
- Choose by task: compare categories → bar (horizontal for long labels); change over time → line/area; part-to-whole with ≤ 5 parts → stacked bar (donut only for 2–4 parts); distribution → histogram/box; correlation → scatter; exact values → table.
- Never 3D, radar for unrelated axes, donuts with 9 slices, dual axes without strong reason.
- Axes: start bars at zero; label units; readable tick labels (sentence case, no uppercase day labels); muted gridlines; no chart junk.
- Color: one series in accent, comparison in neutral; categorical palette only for real categories, ≤ 6–8, colorblind-safe; no gradients, glows, rainbow bars for one metric.
- Direct labels over legends where possible; legend order = visual order.
- Tooltip shows exact value, unit, date; keyboard accessible; table/CSV alternative for screen readers.
- Annotate events (deploy, campaign) when they explain changes.
- Empty/insufficient data: say so in the chart area; never draw fake trends.
- Responsive: fewer ticks, horizontal scroll for long time ranges, or switch to summary on phones.

## 5. Tables
**Anatomy**: toolbar (search, filters, view options, primary action) → header (sticky) → rows → footer (count, pagination).
- Text left-aligned, numbers right-aligned with `tabular-nums`, dates one format, status as badge (text + color).
- Headers sentence case, never wrap; sort indicator with `aria-sort`.
- Separation: horizontal hairlines **or** zebra, not both; no vertical rules unless spreadsheet-like; no card per row.
- Row height: 36–44 default, 28–32 compact, 48–56 touch. Density toggle for power users.
- Row hover highlight; whole-row click opens detail (with a real link in the primary cell); row actions visible (not hover-only on touch) or in a "…" menu with accessible name.
- Truncation: identifying text wraps or truncates with tooltip; numbers and dates never truncate; filenames/emails middle-truncate.
- Column priorities for narrow screens: hide low-priority columns, keep identifier + key metric; or horizontal scroll inside the table container with sticky first column; or transform rows into stacked cards on phones.
- Large data: virtualization, server-side pagination/sorting, column resizing and reordering for power users, saved views.
- Selection: checkbox column, shift-click range, select-all with "Select all 1,240 results" clarification.
- Inline editing: clear edit affordance, save/cancel, validation in place.
- Empty table: keep headers; explain and offer action.

## 6. Filters, search, sort
- Visible active filters as removable chips + "Clear all"; result count always visible.
- State in URL (shareable, survives reload/back).
- Search debounced (~200–300ms), shows what's being searched, highlights matches.
- Facets show counts; disabled options explain zero results.
- Sort default is meaningful (most recent, most urgent), not ID.
- Changing filters keeps scroll context sensible and doesn't reset unrelated state.

## 7. Bulk actions
- Appear when items are selected (contextual bar) with the count; destructive bulk actions confirm with count; undo when possible; progress for long operations; partial-failure report.

## 8. Detail views & editing
- Master–detail split on wide screens; full page on narrow.
- Read view first, edit in place or explicit Edit mode; clear save state; unsaved changes guard.
- Activity/history log for important objects; who changed what and when.
- Related objects as links, not nested cards.

## 9. Admin & settings
- Group settings by user intent with section headings; left nav for long settings; each section saves independently or an explicit sticky save bar — never ambiguous.
- Toggles take effect immediately (with confirmation feedback); forms with submit for multi-field changes.
- Dangerous zone at the bottom, visually separated, named confirmations.
- Explain consequences next to the control ("Members can invite guests. Guests can't see billing.").
- Search across settings for large products.

## 10. Roles, audit, safety
- Permissions visible: what a role can do; disabled controls show why.
- Audit trail for admin actions; export.
- Impersonation/"acting as" banner always visible.
- Environment indicator (production vs staging) unmistakable in internal tools.
- Rate-limit and error states for admin bulk operations.

## 11. Empty/loading/error for data
- Skeletons matching widget shapes; keep last data during refresh.
- Per-widget errors with retry; don't fail the whole dashboard.
- No data yet: explain when data will appear (e.g. "Data appears after your first sale") and how to get there.

## 12. Checklist
- [ ] Each widget answers a named question and links to an action.
- [ ] One dominant view; stat cards honest with comparisons.
- [ ] Charts: right type, units, period, source, accessible alternative, no decorative color.
- [ ] Tables: alignment, tabular numbers, sticky header, sort/filter state, responsive strategy, row actions reachable on touch.
- [ ] Data real or labelled sample; no fake trends or invented totals.
- [ ] App shell, not a marketing column; density appropriate; keyboard efficient (shortcuts for frequent actions, no animations on them).
