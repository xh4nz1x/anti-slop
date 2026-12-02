# Workflow: create or extract a design system

Use when asked to set up tokens, a DESIGN.md, a theme, or to "make the UI consistent".

## Steps
1. **Read** existing theme/tokens/components/brand assets and the best existing screens.
2. **Inventory** raw values: `node <skill>/scripts/slop-scan.mjs <src> --inventory` (radii, shadows, spacing, font sizes, families, weights, colors with counts).
3. **Direction** — 5 lines; mode per surface.
4. **Define scales** — color roles (light + dark, contrast-checked), type (families, scale, weights, tracking, numerals), spacing, radius (concentric rule), elevation ladder, z-index, control heights/density, motion tokens, breakpoints (`tokens-and-systems.md`).
5. **Components** — core set with variants and states: button, link, input, select, checkbox/radio/switch, tabs, menu, dialog, sheet/drawer, toast, tooltip, card, badge, avatar, table, empty state, skeleton, nav.
6. **Write DESIGN.md** (+ PRODUCT.md if missing) from `templates/`.
7. **Migration plan** — list drift (off-scale values, duplicates) with file:line and target token; propose order; don't mass-refactor without agreement.
8. **Verify** — a token preview page or story showing swatches, type scale, buttons, inputs, cards in both themes; contrast table.

## Exit criteria
Tokens in code + DESIGN.md agree; both themes checked; components documented with states; migration list delivered.
