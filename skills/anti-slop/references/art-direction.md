# Art direction: from brief to a buildable visual language

> **TL;DR**
> - Bans keep a page from looking generic; they don't make it good. Art direction is the positive half: a visual idea taken from this business, turned into decisions someone can build and check.
> - Output is a **direction package** of ten parts (brief, idea, moodboard, color, type, composition plan, assets, motion, UI, responsive). Each part names concrete values, not adjectives.
> - Every decision traces back to a fact about the business, audience or content. "Modern", "premium", "minimal" are not decisions; their concrete meaning for this product is.

## Contents
1. When to run it · 2. Inputs · 3. The idea · 4. Direction package · 5. Visual identity engine · 6. Concept rounds · 7. Words that are not decisions · 8. Checks

## 1. When to run it
| Situation | Depth |
|---|---|
| New site, product or rebrand; a major page with no design system | Full package; concept round (§6) when the user wants options or the project is large |
| New page inside an existing system | Idea + composition plan + assets; reuse the rest |
| Component or targeted change | Skip; follow DESIGN.md |
| Small project, user wants no rounds | Choose one direction yourself, state it in 5 lines, build, show the result |

An existing coherent system wins (`direction-and-modes.md` §7). The package then extends it.

## 2. Inputs
Collect before choosing anything visual. Answer from material first, ask once for the rest.
- **Business:** industry, the specific product, price segment, positioning against named competitors, what the business wants the site to change.
- **Audience:** who decides, who uses, their expertise, device and setting, what they compare.
- **Content:** what exists (photos, product, data, documents, people, places, process) and what is missing.
- **Scenarios:** the 2–3 journeys that matter (buy, book, compare, apply, request a quote) and where they end.
- **Brand assets:** logo, colors, type, guidelines, tone, what must not change.
- **Competitors:** what the category looks like, so the direction can stand apart on purpose, not by accident.
- **References** the user likes and dislikes (`direction-and-modes.md` §1). Take properties, never layouts, text, images or marks.

## 3. The idea
The idea is one sentence that connects a fact of the business to a visual mechanism. Write it as *fact → mechanism → where it shows*.

| Fact | Mechanism | Where it shows |
|---|---|---|
| A product's value is a measurable physical property (depth, purity, strength, precision) | the property becomes the axis of the page: scale, a gauge, a cut-away, a sequence that descends or builds | hero, the scroll order, one data moment |
| The business is a place | the place leads: real photography, the map, the light at a time of day | first screen, gallery, booking |
| The product is a process (manufacturing, logistics, treatment) | the process becomes the structure: stages, a diagram, before and after | section order, a technical diagram, a timeline |
| The buyer compares many options | the comparison is the design: a dense, beautiful catalog, filters as the main surface | lead view, cards with real specs |
| The brand is a person or a voice | type and copy lead; images are portraits or the work | statement hero, editorial layout |

Find your own pair each time. A metaphor is valid when a visitor who knows the business recognises it without explanation and when it helps them understand or act. Don't reuse a metaphor from the last project; derive it from this one (`visual-storytelling.md` §4).

## 4. Direction package
Each part is short. Write values, not moods.

1. **Design brief** — business goal, audience, scenarios, content inventory (real / missing), constraints, success criteria the user can check.
2. **Creative direction** — the idea (§3), character (2–3 concrete traits, `direction-and-modes.md` §3), world, what the site must feel like and what it must never feel like.
3. **Moodboard** — 6–12 references grouped by property (composition, type, color, image treatment, motion), each with one line: what to take and what not to take. A grid of pictures without these lines is not a moodboard.
4. **Color system** — roles and proportions: dominant field, secondary field, ink, accent, semantic colors; OKLCH values; contrast pairs checked; how color changes across sections (`color.md`, `craft.md` §2).
5. **Type system** — families with the reason for each, scale with exact steps, weights, tracking, line height, numerals, the role of each size (`typography.md`, `craft.md` §1).
6. **Composition plan** — screen by screen: lead, form, density, transition to the next screen (`composition-library.md`, `visual-storytelling.md`).
7. **Asset direction** — picture strategy, photo brief or generation spec, crop rules, illustration or 3D style, what is drawn in SVG (`imagery-and-icons.md`, `3d-and-spatial.md`).
8. **Motion direction** — the one or two moments that move, triggers, durations, easing, the reduced-motion version (`motion.md`).
9. **UI direction** — buttons, inputs, cards, navigation, focus and states in this language; radius, borders, elevation (`components.md`, `tokens-and-systems.md`).
10. **Responsive direction** — what changes on a phone for each screen: order, crop, what collapses, what is removed, tap targets (`responsive-and-adaptive.md`).

Template: `templates/design-direction.md`. Write the package into DESIGN.md once a direction is chosen.

## 5. Visual identity engine
Build the language from parts that each answer "why this, for this business".

| Part | Decide | Derive from |
|---|---|---|
| Core idea | one sentence (§3) | the business fact |
| Color | dominant field, accent, how much of each | material, place, category, competitors to avoid |
| Type pair | display + text; numerals; case | voice, era, reading load, script support (Cyrillic) |
| Hierarchy | sizes and their roles; how many | content depth, reading vs scanning |
| Graphic elements | 1–2 shapes, lines or marks used repeatedly | the logo, the product's form, the process |
| Geometry | corners, angles, stroke weights, grid | product form (machined, organic, folded, printed) |
| Image style | photo, render, illustration, type-only; grading; crop | what is real and available |
| Backgrounds | solid fields, photo, texture, gradient, and how they alternate | material and light of the world |
| Texture | none, paper, grain, technical pattern | only when the material is real |
| Iconography | one set, stroke, size grid; custom only for product concepts | UI needs |
| Composition principles | symmetry or asymmetry, density, where the lead sits | the idea and the content |
| Accents | the one strong contrast per screen | the most important message |
| Interactive elements | button shape, hover signal, focus ring, states | geometry and color above |

Rule of two: an identity usually needs two distinctive elements (for example a mask shape and a type pairing). Five distinctive elements compete.

## 6. Concept rounds
When the project is large or the user asks for options, make 2–3 concepts. They must differ on these axes, not only in color:

| Axis | Example of a real difference |
|---|---|
| Composition | centred object axis vs. asymmetric editorial grid vs. full-bleed scenes |
| Type character | serif display vs. grotesk with tight tracking vs. condensed caps |
| Visual material | photography vs. rendered object vs. diagrams and type |
| Graphic language | lines and rules vs. a mask shape vs. none |
| Density | sparse showcase vs. dense catalog-first |
| Hero character | object, scene, statement, working demo, proof |
| Content presentation | story sequence vs. comparison table vs. map |
| Metaphor | depth vs. process vs. place |

Each concept still solves the same business task and keeps the Floor. Show them as working HTML previews of the first screen and two key sections at desktop and phone widths, not as text. `scripts/concept-compare.mjs` measures whether previews differ beyond palette.

## 7. Words that are not decisions
| Word | Ask | Write instead (example) |
|---|---|---|
| Modern | modern compared with what in this category? | grotesk at 600, tight tracking −2%, flat fields, no shadows |
| Premium | what signals price here: space, material, restraint, craft? | 60% empty field, serif display, one warm accent at 5%, photography with shallow depth |
| Minimal | what is removed, and what carries the page instead? | no cards; hairlines; one image per screen; type does the hierarchy |
| Bold | which one element is large? | 160 px numerals for one fact per screen |
| Friendly | through shape, color or copy? | 20 px radius, warm paper, sentence case, first person plural |
| Tech | what is technical about the product? | mono for IDs, schematic lines, measured grid visible at 4% |

## 8. Checks
- Swap test: replace the business name with a competitor's. If it still fits, the idea is not from this business.
- Trace test: point at any visual decision and name the fact it comes from.
- Phone test: the idea is visible on the first phone screen.
- Restraint test: count distinctive elements; more than two or three, cut.
- Honesty: every image, number and claim is real or marked as a sample (SKILL.md §8).
