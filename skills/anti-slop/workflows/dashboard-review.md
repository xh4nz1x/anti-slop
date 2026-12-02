# Workflow: dashboard / admin panel review

## Steps
1. **Users & questions** — who uses it, how often, the top 3 questions per screen and the decisions they lead to. Load `dashboards-and-data.md`.
2. **Widget audit** — for each widget: question answered? action linked? data real (or labelled sample)? units, period, source, comparison? Remove/merge candidates.
3. **Hierarchy** — one dominant view; stat cards honest (label, figure, delta vs comparison); no decorative sparklines/rings.
4. **Charts** — type fits task; axes and labels; color encodes meaning only; accessible alternative.
5. **Tables** — alignment, tabular numbers, sticky header, sort/filter state in URL, density, row actions reachable on touch, bulk actions, responsive strategy, empty state.
6. **Shell & navigation** — app shell metrics, active location, breadcrumbs, command palette/shortcuts for power users (no animation on them).
7. **States** — loading per widget, partial failure, no data yet, permission/plan limits, stale data indicator.
8. **Safety** — destructive/bulk actions confirm or undo; environment indicator; audit log; role clarity.
9. **Density & a11y** — readable at chosen density; keyboard navigation in tables/grids; contrast of chart elements.
10. **Report** — findings with IDs (DAT-*, UX-*, CMP-*), widget keep/merge/remove list, **Approve/Block**.
