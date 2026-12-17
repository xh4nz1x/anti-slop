# Direction and surface modes

> **TL;DR**
> - Removing slop is half the job; a clean but generic screen is the next template. The other half is a direction **only this product could have**.
> - Write a 5-line Design Direction before pixels: Product · Character · World · Moments · Signature.
> - Pick a **surface mode** per screen (Persuade, Operate, Read, Experience, Native). The mode sets density, type size, motion budget and how much expression is allowed.
> - A real, coherent brand/design system wins over everything here. Refinement preserves; redesign replaces, and only when asked.

## Contents
1. Discovery questions · 2. Design Direction · 3. Character vocabulary · 4. World → decisions · 5. Surface modes · 6. Variety (avoid convergence) · 7. Respecting existing systems

## 1. Discovery questions
Answer from the code, content and brief first. Ask the user only when a missing answer would change the result (and ask once, batched):
- What task does the user come here to complete? What must they understand first?
- Who is the user, how often do they use it, for how long, on what device, in what setting?
- What is the cost of a mistake here?
- What real material exists: screenshots, data, photos, quotes, logos, numbers, docs? What is absent? (Never present invented content as fact. Absent proof stays absent; other needed content becomes a slot or marked sample, SKILL.md §8.)
- What is the one action this screen should lead to?
- What does the product already say through its name, domain, data, brand, competitors' defaults (to avoid)?

### References and the Taste brief
For a new visual direction, taste has to come from somewhere other than your defaults. Ask for 2–3 examples the user likes (sites, apps, print, a photo of a place) and one they don't want to resemble. Ask once, together with the other questions.
- Turn each example into properties you can build: headline-to-body size contrast, number of sizes, how much of the screen is color, density, corners and lines, image treatment, how things move. "Looks nice" is not a property.
- Write them as the **Taste brief** (`templates/design-direction.md`), 5–7 lines. Take properties only, never another site's layout, text, images or marks.
- Look at a reference before describing it. If you cannot open it, say so and ask for a screenshot.
- No examples: offer 2–3 directions in plain words (for instance a print poster, a ruled ledger, a tactile shop sign) and let the user pick. If the user wants no questions, choose one and state it.

## 2. Design Direction (5 lines)
```
Product:   one plain sentence: what it is and for whom.
Character: 2–3 concrete traits (see vocabulary). Banned: clean, modern, sleek, minimal, premium, beautiful, intuitive.
World:     the place/material/practice the product belongs to (a print shop, a cockpit, a field notebook, a trading floor, a kitchen pass).
Moments:   1–2 places where richer color/material/motion is allowed (e.g. the hero visual, the empty state, the success screen).
Signature: one small, repeatable, product-specific detail (keycaps for shortcuts, a route line, a stamp, a ticket edge, a status vocabulary).
```
Rules: chrome stays quiet; richness concentrates in the moments. The signature is small and consistent, not a second decoration layer. Do not replace removed decoration with new decoration (glass → grain → neon → bento is still decoration).

**Memorable move** (Persuade and Experience): clean is the minimum, not the goal. Commit to one large, visible decision taken from the product itself: a composition built around its real object, an oversized type or color treatment from its world, or a working demo of what the visitor wants to do. A small detail such as one tag or badge is a signature, not this. It must help the visitor and survive on a phone. Operate surfaces don't need it, but should not fall back to unstyled gray tables either (§5).

How to execute scale, color proportion, grid, rhythm and tension: `references/craft.md`. The full direction package (moodboard, composition plan, asset, motion, UI and responsive direction), the visual identity method and concept rounds: `references/art-direction.md`. Page as a sequence of screens: `references/visual-storytelling.md`.

**Template test** at the end: swap the product name for a competitor's. If the screen still fits, push the direction harder (world, signature, copy).

## 3. Character vocabulary
Use concrete words that imply decisions:
measured · technical · exact · dense · calm · warm · tactile · editorial · literary · industrial · utilitarian · archival · clinical · playful · rowdy · handmade · nocturnal · sunlit · cartographic · instrument-like · ledger-like · quiet · loud · confident · gentle · fast · deliberate.

Each implies choices. *Ledger-like* → tabular figures, rules not cards, restrained color, mono for IDs only. *Tactile* → visible material (paper tint, real photography), slightly larger radii, physical press feedback. *Instrument-like* → high density, precise alignment, one signal color, no decoration.

## 4. World → decisions
| World leans… | Neutrals | Accent families | Type character | Imagery |
|---|---|---|---|---|
| Warm/human (food, craft, care) | warm grays, paper | amber, coral, ember, terracotta | humanist sans, a text serif for long reading | real photography, people with permission |
| Cool/technical (infra, data, dev) | neutral or blue-gray ink | cobalt, teal, sky, signal green | grotesk/neo-grotesk, mono for code | product UI, diagrams |
| Natural (outdoors, health, climate) | stone, sand, moss-gray | moss, sage, ocean | humanist sans | landscape, objects |
| Editorial (publishing, culture) | off-white paper, true ink | one ink color, red as marker | text serif + sans for UI | photography, typography-led |
| Financial/legal (trust, precision) | cool neutrals | deep green, navy, oxblood | neutral sans, tabular figures | charts, documents |
| Playful (consumer, games, kids) | brighter neutrals | 2 saturated colors max with role | rounded/characterful sans | illustration in one style |
Avoid purple→blue unless the brand is purple. Avoid dark + glow unless the use scene is dark.

## 5. Surface modes
Pick per surface, not per product. A docs index is *Read* even for a fashion brand; a pricing page is *Persuade* even inside an app.

| | Persuade | Operate | Read | Experience | Native |
|---|---|---|---|---|---|
| Surfaces | landing, pricing, launch, signup | dashboards, admin, settings, tools, CRUD | docs, articles, changelog, help | portfolio, gallery, showcase | iOS, Android, RN/Flutter/SwiftUI/Compose |
| Goal | point of view + one action | scan, decide, act fast | comprehension | the work leads | platform trust |
| Density | low–medium | medium–high | medium | low | platform default |
| Body size | 16–18px | 13–15px | 16–18px, 60–75ch | varies | platform (17pt iOS body, 14–16sp Android) |
| Color | brand accent + one moment | neutral chrome, color = meaning | ink + one link color | the work's colors | platform semantic colors + brand tint |
| Motion budget | one authored entrance + micro feedback | micro feedback only, < 250ms | almost none | can be expressive, user-controlled | platform transitions, gesture-driven |
| Expression | full | world lends type, palette, density, one signature; never layout/nav/controls | world frames the column | maximum | inside platform conventions |
| Typical failure | template hero + invented proof | "dashboard of nothing", marketing styling in tools | cards/hero on docs, low contrast gray prose | effects over work | web port, wrong-platform skin |

Operate mode warning: "a gray screen with one accent" is not restraint by itself, it's the category default without the category's polish. Density, alignment, states, keyboard and data honesty are where an app earns quality.

## 6. Variety: avoid convergence
Agents converge on the same page: the same brief gets the same palette, hero and signature. Counter it deliberately.

**Roll a seed** for a new site, product or visual direction: `node <skill-dir>/scripts/design-seed.mjs` (`--surface operate` for tools, `--brand #rrggbb` to keep a brand hue, `--count 3` for a concept round). It returns a random seed, a color harmony scheme with contrast-checked tokens, and picks for lead, layout, type, shape and detail.
- Your first idea is the default this replaces. Build with the rolled picks; translate each into the product's world.
- Change a pick only when it conflicts with the brand, the facts, the Floor or the reader's task; say which and why. Reroll at most twice, never until it looks like your first idea.
- Rare experimental schemes are intended. Render them and judge; adjust lightness or chroma, keep contrast.
- Report the seed, so the direction can be repeated.
- Skip it when a design system or chosen direction exists (§7), or for a targeted change. If scripts can't run, pick a hue family and hero shape you would not have chosen first, and say so.

Also:
- Choose the hero shape from content: **product-first** (real UI dominant), **split** (text + visual ≥ half width), **statement** (type-led, short), **scene** (one full-bleed image with calm area for the headline), **editorial** (article-like), **proof-first** (a real result/number with source), **interactive** (a working mini demo).
- Choose section forms from content: table, timeline, annotated screenshot, before/after, single big example, FAQ, quote with context, steps, comparison, map, changelog, not "3 cards" by default (`composition-library.md`).
- Concepts in a concept round differ in composition, type character, material, graphic language, density, hero, content presentation and metaphor, not in palette alone (`art-direction.md` §6); check with `scripts/concept-compare.mjs`.
- If you've built pages in this project before, don't repeat the last layout shape. If the user wants a consistent family, vary within the system instead.

## 7. Respecting existing systems
- Read DESIGN.md, PRODUCT.md, tokens, theme files, component library, brand assets **first**. They override this skill's defaults.
- If the existing system is coherent: extend it; flag only real problems.
- If it is partial: fill gaps with values consistent with what exists.
- If it is itself slop (indigo gradient brand by accident): propose the change, explain why, and get agreement before replacing a visual identity.
- Never rename the product, change features, reorder critical workflows, alter business logic, analytics, permissions or API contracts during visual work.
