# Workflow: component and design-system review

Use for buttons, inputs, cards, menus, dialogs, tables, or a whole component library.

## Steps
1. **Inventory** — all implementations of each component (search for duplicates: `Button`, `Btn`, `PrimaryButton`, raw `<button className=…>`), their variants, sizes and usages.
2. **Semantics** — native element, accessible name/role/state, APG pattern for custom widgets.
3. **State matrix** — render every variant × state (default, hover, focus-visible, active, disabled, loading, error, selected) in both themes; long label; RTL; 200% zoom (`components.md` §1).
4. **Tokens** — colors, radius, spacing, type, motion come from tokens; flag raw values.
5. **API** — variants named by role (`primary/secondary/ghost/destructive`), not by look (`blue/big`); sizes consistent across components (sm/md/lg map to the same heights everywhere).
6. **Consistency** — same height for button, input, select at each size; icon sizes and gaps consistent; focus ring identical.
7. **Usage** — one primary per view; correct component per role (link vs button, switch vs checkbox, dialog vs popover).
8. **Report** — table per component:

| Component | Issue | Evidence | Fix | Priority |
|---|---|---|---|---|

Motion findings use Before/After/Why (`motion.md` §13). End with consolidated recommendations (merge duplicates, token changes) and **Approve/Block**.
