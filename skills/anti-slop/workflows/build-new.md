# Workflow: build new UI

Use for a new page, screen, feature, component or product.

## Inputs
Brief, existing code/design system, real content and material (screenshots, data, copy, photos), target platforms.

## Steps
1. **Read context** — DESIGN.md, PRODUCT.md, tokens/theme, component library, routes, conventions, nearby screens. Note what must be reused.
2. **Inventory material** — list what's real (content, data, proof, images) and what's absent. Absent stays absent or becomes an honest slot.
3. **Mode + Direction** — pick the surface mode per screen; write the 5-line Direction (Lite: one line). Persuade/Deep: also pick the hero shape and section forms from content (`direction-and-modes.md` §6).
4. **Ask once if needed** — only questions whose answers change the result (audience, the one action, available material, tone), batched. Otherwise state assumptions and proceed.
5. **Plan states** — list the states the UI needs (`states-and-feedback.md` §1).
6. **Tokens first** — reuse or define tokens (color roles, type scale, spacing, radius, elevation, motion) before components.
7. **Build the lead first** — the hero / main view / primary component. Render it and review against the Floor and the Direction before building the rest.
8. **Build the rest** — content-driven sections/components; reuse components; one primary action per view.
9. **States and edge cases** — implement loading/empty/error/success/disabled; feed worst-case data.
10. **Motion last** — only what passes the frequency/purpose gate; reduced-motion path.
11. **Verify** — run the verification ladder for the active mode (SKILL.md). Fix every Floor finding. Re-render.
12. **Report** — build output contract (SKILL.md).

## Exit criteria
- Floor: zero findings (scanner + manual).
- Direction visible in the result (swap test passes).
- States implemented for what was built.
- Verified at the widths the mode requires, or limitations stated.
