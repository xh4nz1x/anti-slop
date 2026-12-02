# DESIGN.md and PRODUCT.md

> **TL;DR**
> - `DESIGN.md` (project root) is the written design system agents read before building UI: tokens + rules + do/don't. `AGENTS.md` says how to build; `DESIGN.md` says how it should look and feel.
> - `PRODUCT.md` holds product truth: audience, jobs, real proof, forbidden claims. It prevents invented content.
> - If they exist, read them first; they override this skill's defaults. If they don't and the work is more than a one-off, create them from `templates/`.
> - Keep them short, concrete and current; update them when decisions change (and after users correct the agent's taste).

## Contents
1. When to read/write · 2. DESIGN.md format · 3. PRODUCT.md format · 4. Extracting from an existing codebase · 5. Keeping it alive · 6. Conflicts

## 1. When to read/write
- **Read**: always before UI work (also look for `design-system/`, `tokens.*`, `theme.*`, `tailwind.config.*`, `globals.css`, Figma links, brand guides).
- **Write**: new product (Deep mode), redesign, or when consistency audits show drift. Lite mode never writes it unless asked.
- **Update**: after a redesign, new component patterns, or when the user corrects a taste decision ("we never use uppercase labels") — capture it as a rule.

## 2. DESIGN.md format
Optional YAML frontmatter with machine-readable tokens, then 9 sections (compatible with the common DESIGN.md format used by design agents):
```markdown
---
name: <product>
version: 1
colors: { bg: "oklch(98.5% 0.004 85)", surface: "...", text: "...", text-secondary: "...", accent: "...", focus: "{colors.accent}" }
typography: { sans: "Instrument Sans", mono: "JetBrains Mono", scale: [12, 13, 14, 16, 18, 22, 28, 36], weights: [400, 500, 600] }
space: [4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96]
radius: { sm: 6, md: 8, lg: 14 }
motion: { fast: 150ms, base: 220ms, ease-out: "cubic-bezier(0.23, 1, 0.32, 1)" }
---
1. Visual theme & atmosphere — Direction (product, character, world, moments, signature), mode per surface, density.
2. Color palette & roles — semantic name, value (light/dark), role, contrast notes.
3. Typography — families and why, scale table (role, size, line-height, weight, tracking), case rules, numerals.
4. Components — buttons (variants, sizes, states), inputs, cards, nav, tables, dialogs, toasts — with do/don't.
5. Layout — grid, containers, spacing rules, app shell metrics, breakpoints.
6. Depth & elevation — surface ladder, shadows, borders, z-index.
7. Do's and don'ts — product-specific bans (e.g. "no uppercase labels", "no gradients", "accent only on primary actions").
8. Responsive behavior — breakpoints, touch targets, collapse strategy, mobile patterns.
9. Agent prompt guide — 5–10 lines an agent can follow quickly; quick color/type reference.
```
Use `templates/DESIGN.md` as the starting file.

## 3. PRODUCT.md format
```markdown
# Product truth
- What it is (one sentence) / who it's for / jobs it does
- Real proof available: customers (with permission), metrics (source, period), quotes (name, role), awards, certifications
- Forbidden claims: anything not listed above; specific phrases legal disallowed
- Pricing & limits (current)
- Voice: 3 adjectives + do/don't examples; glossary of product terms
- Competitors and their visual defaults to avoid
```
Use `templates/PRODUCT.md`.

## 4. Extracting from an existing codebase
1. Inventory tokens and raw values (`slop-scan.mjs --inventory`).
2. Cluster into scales; pick the canonical value per cluster.
3. Identify components and their variants/states; note duplicates.
4. Write DESIGN.md with the canonical values and the rules implied by the best existing screens.
5. List drift to fix (values outside scales, duplicate components) as follow-up tasks — don't mass-refactor without agreement.

## 5. Keeping it alive
- One source of truth: tokens in code are generated from or mirrored by DESIGN.md frontmatter; note which is canonical.
- After each correction from the user about taste, add a rule with the reason.
- Date the file; keep it under ~300 lines; link out to deeper docs.

## 6. Conflicts
Priority: explicit user instruction > PRODUCT.md facts > DESIGN.md system > this skill's defaults. If DESIGN.md mandates a known slop pattern (e.g. gradient text), follow it and mention the trade-off once; don't silently override a documented brand.
