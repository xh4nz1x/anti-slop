# Slop catalog

> **TL;DR**
> - Diagnostic catalog of ~230 patterns that make interfaces read as generic, template-made, dishonest or careless.
> - Every entry: **ID · tier · name**, then *Detect* (what to look for), *Fix* (simplest good replacement), *OK when* (the legitimate exception).
> - Tiers: **F = Floor** (never ship; not waivable), **R = Reflex** (template default; waivable only with a written, page-specific reason), **T = Taste** (judgment call; mention, don't block).
> - One match is a prompt to look, not a verdict. Slop is **defaults arriving together** without a reason. Never call something "AI-made" as a fact.
> - Cite IDs in reports (`CPY-03`) instead of re-explaining. The scanner (`scripts/slop-scan.mjs`) uses the same IDs.

## Contents
1. [COL: Color, effects, surfaces](#col-color-effects-surfaces)
2. [TYP: Typography](#typ-typography)
3. [CPY: Copy and microcopy](#cpy-copy-and-microcopy)
4. [CMP: Components](#cmp-components)
5. [LAY: Layout and composition](#lay-layout-and-composition)
6. [IMG: Imagery, icons, illustration](#img-imagery-icons-illustration)
7. [MOT: Motion](#mot-motion)
8. [UX: Interaction, states, feedback](#ux-interaction-states-feedback)
9. [FRM: Forms](#frm-forms)
10. [DAT: Dashboards, data, tables](#dat-dashboards-data-tables)
11. [MOB: Mobile and native](#mob-mobile-and-native)
12. [A11Y: Accessibility](#a11y-accessibility)
13. [RSP: Responsive](#rsp-responsive)
14. [TRU: Trust, honesty, legal](#tru-trust-honesty-legal)
15. [PRF: Performance](#prf-performance)
16. [SYS: Tokens, consistency, code](#sys-tokens-consistency-code)
17. [Combination signals](#combination-signals)
18. [Community hypothesis list](#community-hypothesis-list)

---

## COL: Color, effects, surfaces

**COL-01 · R · Default indigo→violet gradient**
Detect: gradients in the ~#6366f1 → #8b5cf6/#a855f7 range (Tailwind `from-indigo-500 to-purple-600`, `from-violet-*`) on hero, buttons, borders, glows. Fix: one flat accent chosen from the product's world; use it for actions only. OK when: purple is the real, documented brand color.

**COL-02 · R · Gradient-filled headline text**
Detect: `background-clip: text` + gradient on headings, logo or "key words". Fix: one solid ink color; emphasis from size, weight or a line break. OK when: a brand wordmark that is genuinely a gradient asset (not CSS on running text).

**COL-03 · R · Glow-lit "premium" dark mode**
Detect: blue-black page + radial spotlights + colored glows + gradient-bordered cards. Fix: one flat dark ground, surfaces separated by lightness steps and hairlines. OK when: a dark theme on its own is never a finding.

**COL-04 · R · Colored glow shadows**
Detect: `box-shadow: 0 0 20px rgba(139,92,246,.5)`, zero-offset colored halos, `shadow-purple-500/50`. Fix: no shadow, or a tight neutral shadow with a real offset for real elevation. OK when: a focus ring, or a game/creative product whose world is light.

**COL-05 · R · Hue-to-hue gradients on surfaces**
Detect: backgrounds or cards blending two unrelated hues (purple→pink, cyan→blue, orange→pink). Fix: flat surfaces; if needed, a small tonal shift inside one hue. OK when: the gradient encodes data (heatmap, scale) or is the brand's signature asset.

**COL-06 · R · Blurred orbs and blobs**
Detect: absolutely positioned `blur-3xl` circles behind the hero, "aurora", mesh blobs. Fix: remove; fill the space with the product, a real visual, or nothing. OK when: almost never, only as a deliberate, art-directed illustration.

**COL-07 · R · Glass/frosted surfaces as decoration**
Detect: `backdrop-filter: blur()` on ordinary cards, nav pills, modals over flat backgrounds. Fix: solid surfaces. OK when: a control floats over real media/maps/content that should stay visible (video controls, map overlays, OS-style materials), and stays legible.

**COL-08 · R · Oversized soft shadow**
Detect: small cards/icons with a shadow far wider than the element (`shadow-2xl` on a 64px tile), often stacked with a border and tint. Fix: hairline only, or a tight neutral shadow sized to the elevation. OK when: a genuinely floating layer (menu, popover, dialog).

**COL-09 · R · Shadow on every surface**
Detect: every card, button, input and section elevated. Fix: elevation ladder, whitespace → hairline → tinted well → card; shadows only for things that float. OK when: never as a blanket rule.

**COL-10 · R · Border *and* shadow *and* tint *and* glow on one element**
Detect: stacked separation devices on one box ("ghost card": 1px border under a wide soft shadow). Fix: declare elevation once, border **or** shadow, never both. OK when: a focus or selected state adds one extra device temporarily.

**COL-11 · R · Rainbow of tinted boxes**
Detect: unrelated blue/amber/green/pink tinted cards side by side without semantic meaning. Fix: neutral surfaces; color only where it encodes status, category or data. OK when: categories are real and the palette is a coherent, documented set.

**COL-12 · R · Stock warm "cozy" palette**
Detect: beige base + amber/orange/stone washes everywhere as default warmth. Fix: neutral base tinted toward the product's world + one restrained warm accent. OK when: the brand truly is that palette.

**COL-13 · T · Pastel wash without fit**
Detect: soft pink/lilac/mint/cream sections picked for "friendliness". Fix: derive from the product world; one accent. OK when: children's, wellness or craft products where the world supports it.

**COL-14 · R · Pure #000 / #fff as unexamined defaults**
Detect: literal `#000`, `#fff`, `black`, `white` as page and ink outside tokens. Fix: tuned neutrals (e.g. ink L≈16–24%, paper L≈96–98% in OKLCH, slight hue tint). OK when: e-ink, print, maximum-contrast modes, or a deliberate brutalist system.

**COL-15 · R · Neon borders and outlines**
Detect: saturated 1–2px borders around ordinary cards/inputs, `ring-cyan-400` decor. Fix: hairline at 6–15% of ink. OK when: focus indicators (they *should* be strong).

**COL-16 · R · Accent everywhere**
Detect: accent color on headings, icons, borders, badges, links and buttons at once (> ~8% of the viewport). Fix: accent reserved for primary actions, current state and one moment; ≤ ~5% of the screen. OK when: a brand-color section band used once.

**COL-17 · R · Decorative grids, dot fields, noise, grain**
Detect: dot-grid/line-grid backgrounds, `feTurbulence` grain, "blueprint" patterns with nothing technical under them. Fix: remove. OK when: the canvas *is* a grid (editor, CAD, whiteboard) or the brand world is genuinely print/paper.

**COL-18 · R · Glow as status**
Detect: pulsing halo instead of a label ("Live", "Online"). Fix: small flat dot + word; only when the state is real and changing. OK when: never as the only signal.

**COL-19 · F · Color as the only signal**
Detect: red/green alone for status, required fields, errors, chart series. Fix: add text, icon or shape. OK when: never, this is a WCAG failure.

**COL-20 · R · Light/dark picked by category**
Detect: "developer tool → dark", "wellness → beige", regardless of where and when it's used. Fix: choose by use scene (long reading, night monitoring, bright offices), support both when users need it. OK when: the use scene justifies it.

**COL-21 · F · Dark mode made by inversion**
Detect: `filter: invert()`, mechanically flipped tokens, pure-black surfaces with saturated accents vibrating. Fix: design the dark ramp: surface steps by lightness, desaturated accents, re-checked contrast. OK when: never.

**COL-22 · R · Translucent text and icons on color**
Detect: gray secondary text on colored surfaces, `opacity-50` text. Fix: tint secondary text from the surface hue, re-check contrast. OK when: disabled state, still ≥ 3:1 for meaning-carrying parts.

**COL-23 · T · Hard offset shadows outside a brutalist world**
Detect: `box-shadow: 4px 4px 0 #000` on a soft, rounded product. Fix: pick one world: commit to neo-brutalism or drop it. OK when: the whole system is brutalist.

**COL-24 · R · Gradient in a single data series**
Detect: bars with gradient fills, rainbow bars for one metric. Fix: one solid series color; highlight one bar if needed. OK when: sequential encoding of value.

**COL-25 · R · Stock blue-violet accent**
Detect: a flat accent in the framework default range (`bg-indigo-600`, `#4f46e5`, `#7c3aed`, `#2563eb`, a primary token in saturated mid blue-violet) that nobody chose. Fix: take the accent from the product's world or the user's references; offer palettes to choose from (`design-seed.mjs --count 3 --html`). OK when: it is the documented brand color, or the user picked it; waive with that source.

**COL-26 · T · Stock look as a bundle**
Detect: (a) warm cream background + contrast display serif + terracotta/clay accent, or (b) near-black background + one acid-green or vermilion accent, regardless of subject. Each part is fine alone; the bundle appears by default. `slop-scan` reports it once per project when background tokens, an accent token and (for (a)) a serif stack form the bundle; it cannot know the subject, so read it against the brief. Fix: derive palette and type from the subject (materials, place, trade); if the look is chosen, say why in the Direction. OK when: the brief or brand sets it, or the subject lives in that world (ceramics, bakery for (a); nightlife, gaming for (b)).

---

## TYP: Typography

**TYP-01 · R · Default font without a decision**
Detect: Inter/Geist/Roboto/system stack/Poppins chosen by nobody; no note on why. Fix: choose a face for the product's character, test 2–3 with real copy, keep the one you can defend. OK when: it was chosen on purpose (dense data UI, native feel, brand). The font is never the defect; the lack of decision is.

**TYP-02 · R · Serif italic word inside a sans headline**
Detect: "Build *beautiful* products" with one word in display serif italic. Fix: one voice per headline; emphasis via weight or line break. OK when: a consistent editorial system where italic serif is the voice throughout.

**TYP-03 · R · Display serif as "premium" costume**
Detect: high-contrast display serif hero on a SaaS/dev tool with no editorial voice elsewhere. Fix: a face that fits the product; serif only if the product reads/publishes. OK when: editorial, publishing, luxury goods, culture.

**TYP-04 · R · Eyebrow/kicker above every heading**
Detect: tiny uppercase, letter-spaced labels ("FEATURES", "HOW IT WORKS") above most section titles, often restating them. Fix: delete; let scale and spacing introduce sections. OK when: one label that adds information (date, category, step, status).

**TYP-05 · R · Whole sentence at display size**
Detect: ≥10-word marketing sentence set across 3–4 lines at hero size. Fix: ≤ 7–10 words big; the rest as a normal-size subline. OK when: a short, product-specific statement.

**TYP-06 · R · Tracked uppercase labels everywhere**
Detect: `uppercase tracking-widest` on labels, nav, table heads, buttons. Fix: sentence case, weight 500, no tracking below 16px. OK when: tiny functional codes (SKU, keycaps), or a brand that uses caps consistently at legible size.

**TYP-07 · R · Heavy weights by reflex**
Detect: 700–900 headings everywhere, `font-black` heroes. Fix: 2–3 weights (e.g. 400/500/600 for product UI; contrast via size). OK when: a poster-like brand that commits to it.

**TYP-08 · R · Too many sizes and families**
Detect: > 8 font sizes, > 2 families (+1 mono for code), a new size per section. Fix: a scale (ratio 1.2–1.25 for UI, up to 1.333 for marketing), 6–8 steps total. OK when: never "per section".

**TYP-09 · R · Monospace as "technical" costume**
Detect: mono labels, captions, nav or numbers on non-code content. Fix: mono only for code, keys, IDs, measurements. OK when: those uses.

**TYP-10 · F · Unreadable body text**
Detect: body < 16px on marketing/reading surfaces, < 13px functional text anywhere, prose leading < 1.3, measure > 85ch. Fix: 16–18px body (14–15px acceptable in dense apps), leading 1.4–1.6, measure 45–75ch. OK when: never below 11px for anything.

**TYP-11 · R · Tight tracking applied to everything**
Detect: negative letter-spacing on body and small text. Fix: tracking 0 below 16px; −0.01 to −0.03em only on large display; floor −0.04em. OK when: none below body size.

**TYP-12 · R · Italic used as generic emphasis**
Detect: italic spans in UI copy for "flavor". Fix: weight or rewording. OK when: titles of works, quotes, foreign terms.

**TYP-13 · R · Numbers without tabular figures**
Detect: changing numbers, tables, prices, timers that jitter; mixed number formats. Fix: `font-variant-numeric: tabular-nums`; one format via `Intl.NumberFormat`. OK when: static prose numbers.

**TYP-14 · T · Orphans and ragged headings**
Detect: one-word last lines in headings/short paragraphs. Fix: `text-wrap: balance` for headings, `pretty` for body. OK when: n/a.

**TYP-15 · R · System display face as display voice**
Detect: Impact, Arial Black, default platform sans at 80px "because it was installed". Fix: load a chosen display face or stay with a well-set text face. OK when: native apps using the platform font correctly (SF / Roboto), that's correct, not slop.

**TYP-16 · F · Faux bold/italic and missing glyphs**
Detect: synthesized weights, fallback glyphs for Cyrillic/Greek/Vietnamese, tofu boxes. Fix: load real weights/subsets; `font-synthesis: none`; check language coverage. OK when: never.

**TYP-17 · R · Highlighter/marker behind words**
Detect: colored bars or squiggles under "key" words as decoration. Fix: weight or plain text. OK when: a real search/selection highlight.

**TYP-18 · R · Uppercase display that wraps with leading < 1.0**
Detect: stacked caps headlines with lines colliding. Fix: leading ≥ 1.0 for caps, or sentence case. OK when: never colliding.

**TYP-19 · T · Small typographic trim by default**
Detect: metadata lines joined by middle dots ("City · 2026 · Brand") on 3+ lines, an arrow "→" on most links and buttons, "WORD — fragment" captions. `slop-scan` counts each per file: 3+ dotted lines, 3+ such captions, an arrow on 3+ links that are at least 60% of 4+. Fix: a plain sentence or table; an arrow only on links that lead further in a flow (next step, "all works"). OK when: a real catalog or bibliographic line, or one "next" link type in step navigation.

---

## CPY: Copy and microcopy

**CPY-01 · R · Hype vocabulary**
Detect (EN): unlock, unleash, elevate, empower, supercharge, seamless(ly), effortless(ly), revolutionize, game-changing, next-gen, cutting-edge, world-class, best-in-class, robust, powerful, magic(al), future-proof, leverage, streamline, transform your, take X to the next level. (RU): революционный, бесшовный, раскройте потенциал, выведите на новый уровень, инновационный, передовой, мощный, уникальный, магия, легко и просто, всё в одном, умный (без пояснения), прокачайте, лучшее решение. Fix: say what the product actually does, with a noun, number or consequence. OK when: one ordinary use in long prose.

**CPY-02 · R · Portable headline**
Detect: could advertise any product ("Build faster. Ship smarter.", "The all-in-one platform for modern teams", "Работайте эффективнее"). Fix: name audience + job + outcome ("Invoices, payroll and expenses for teams of 5 to 50"). Swap test: if a competitor could use it unchanged, rewrite.

**CPY-03 · R · AI contrast formula**
Detect: "not X, but Y", "it's not about X, it's about Y", "more than just X", "не просто X, а Y". Fix: state Y directly. OK when: one genuine contrast in long text.

**CPY-04 · R · Rhythmic triads**
Detect: "Fast. Secure. Simple." / "Plan, build, ship." / "Быстро. Надёжно. Удобно." repeated as a section device; dot-joined lists ("Fast · Secure · Simple"). Fix: one concrete sentence about the most important property. OK when: a real three-step process.

**CPY-05 · R · Faux-insight setups**
Detect: "Here's the thing", "What nobody tells you", "The uncomfortable truth", "Spoiler:", "Вот в чём дело". Fix: make the claim. OK when: a sourced finding follows.

**CPY-06 · R · Em-dash habit**
Detect: any em dash in headlines, buttons, nav or card titles, or more than 1 per ~100 words of marketing copy. Fix: period, comma or colon; the default for site copy is none. OK when: one dash that clearly improves a long sentence. (In Russian, the dash is grammatical — judge by rhythm-crutch use, not presence.)

**CPY-07 · R · Emoji in headings, bullets, buttons, nav**
Detect: 🚀 ✨ 🔥 💡 ✅ leading headings, list items, labels. Fix: remove; use an icon from the set only if it carries meaning. OK when: user-generated content, chat/social products, or a single status symbol with meaning.

**CPY-08 · R · Stock CTAs**
Detect: "Get started", "Learn more", "Try for free", "Explore", "Book a demo" on every button, "Узнать больше", "Начать". Fix: verb + object naming the first thing they get ("Start a 14-day trial", "See pricing", "Read the API docs"). OK when: one conventional button where context is obvious.

**CPY-09 · F · Invented stats**
Detect: "10,000+ teams", "99.9% uptime", "3x faster", "4.9★" with no source, method, period. Fix: show only measured numbers with source/period, or remove. Mark unknowns as visible slots. OK when: never invented.

**CPY-10 · R · Greeting and exclamation chrome**
Detect: "Welcome back, Alex! 👋", "Awesome!", "Oops!", "Ура!" in product UI. Fix: neutral, informative copy; no exclamation marks in UI. OK when: genuine celebration of a rare milestone, once.

**CPY-11 · R · Trailing periods on labels; Title Case Everywhere**
Detect: "Save changes." on buttons; "Create New Project Now" title case in product UI. Fix: sentence case; no period on labels, buttons, list items; periods on full sentences. OK when: brand style guide says otherwise.

**CPY-12 · R · Headings that repeat the paragraph**
Detect: heading = summary of the next sentence. Fix: make the heading carry the point or remove the sentence.

**CPY-13 · R · Features without outcomes**
Detect: "Advanced analytics", "Smart automation" with no "so that…". Fix: capability + consequence for the user ("Flags invoices 30 days overdue and drafts the reminder").

**CPY-14 · R · "AI-powered" sticker**
Detect: "AI-powered", "✨ AI", sparkles on every feature. Fix: describe what it does; mention AI where it changes trust or behavior. OK when: the AI part is the actual product and explained.

**CPY-15 · R · Vague error/empty copy**
Detect: "Something went wrong", "No data", "Error 500", "Oops!". Fix: what happened + why (if known) + what to do next + keep input. Empty: why empty + one action.

**CPY-16 · R · Lorem ipsum, `[X]`, `123,456`, "John Doe"**
Detect: placeholder data in shipped or demo UI. Fix: realistic, internally consistent sample data, labelled as sample if shown publicly.

**CPY-17 · R · Over-politeness and filler**
Detect: "Please note that", "Simply", "Just", "Easily", "Kindly". Fix: delete.

**CPY-18 · R · Anthropomorphic or jokey system voice**
Detect: "I'm thinking…", "Hang tight, we're crunching numbers 🧠". Fix: plain status ("Generating report… about 20 s").

**CPY-19 · T · Inconsistent terminology**
Detect: "workspace/project/space" for the same object; "Delete/Remove/Archive" interchangeably. Fix: glossary; one term per concept.

**CPY-20 · R · Pricing without the price**
Detect: "Contact us" on every tier, hidden limits, "Starting at" with no real plan. Fix: show prices, limits, what's excluded. OK when: true enterprise-only with an explanation.

---

## CMP: Components

**CMP-01 · R · Three equal icon-cards as default section**
Detect: 3 identical cards: icon in tinted square + bold title + 2 vague lines. Fix: show the most important thing fully; use the form the content needs (screenshot, list, table, diagram, steps). OK when: three genuinely parallel items of equal weight, with specific content.

**CMP-02 · R · Rounded-square icon tiles**
Detect: every feature/list item has a line icon inside an identical rounded tile. Fix: drop the tile; icon inherits text color, or no icon. OK when: app icons / integration logos (real marks).

**CMP-03 · R · Icon tinted in its own hue**
Detect: `bg-blue-500/10 text-blue-500` icon chips in a rainbow grid. Fix: icons in muted/secondary text color, no container. OK when: the hue carries meaning the user learns (one color per category, status or data series) and the set is small.

**CMP-04 · R · Announcement pill**
Detect: "✨ New: AI features", "Introducing v2.0 →", "Beta" chips above the hero or on nav items without current status. Fix: only real, current, dated status. OK when: one factual release note link.

**CMP-05 · R · Pulsing/glowing status dot**
Detect: `animate-ping`/`animate-pulse` dots next to "Live", "All systems operational" on static pages. Fix: flat dot + word, only when live data drives it. OK when: the dot reflects live data that can change while the page is open (a stream, a running job); then it pulses once on change, not forever.

**CMP-06 · R · Pills and capsules everywhere**
Detect: `rounded-full` on buttons, cards, tabs, inputs, nav, badges. Fix: radius scale by size (controls 6–10, cards 12–16, pills only for small tags/chips). OK when: a system that commits to round shapes consistently (and nested radii still work).

**CMP-07 · R · Side-stripe cards**
Detect: thick colored `border-left` (≥ 2px) on rounded cards/alerts/list rows. Fix: let a list be a list; one callout style for real asides, without the stripe. OK when: a blockquote in prose; code-diff gutters.

**CMP-08 · F · Thick borders on rounded containers**
Detect: `border-2`+ with `rounded-xl`+ on cards, panels, callouts, sections. Fix: hairline, spacing or tint. OK when: focus/selected state, or an approved brutalist system.

**CMP-09 · F · Card inside card**
Detect: nested surfaces each with border/background/radius competing. Fix: one surface per region; group inside it with spacing and dividers.

**CMP-10 · R · Every section wrapped in a card**
Detect: whole page made of white cards on gray. Fix: content on the page; cards only for distinct, independently actionable units. OK when: each card is an object the user can act on separately (a lot, an order, a booking slot), or the page is a dashboard of independent widgets.

**CMP-11 · R · Decorative terminal / code window**
Detect: fake `$ npm install magic` windows with traffic-light dots, typing animations. Fix: a real, copyable command or real code, or nothing. OK when: real, relevant code.

**CMP-12 · F · Drawn browser/OS chrome**
Detect: hand-built browser bars, macOS traffic lights, phone frames around fake UI. Fix: real screenshots, cropped; no fake chrome.

**CMP-13 · R · Multiple primary buttons**
Detect: > 1 filled/accent button per view or card group; equal-weight "Sign up" + "Book demo". Fix: one primary per view; secondary as outline/ghost; tertiary as link. OK when: separate, independent cards (pricing tiers) each with one.

**CMP-14 · R · Buttons as gradients, glows, or shadows**
Detect: gradient fills, glow on hover, `shadow-lg` buttons, shine sweep. Fix: flat fill, hover = one step darker/lighter, press = scale 0.97–0.98 or 1px down. OK when: the brand system defines a gradient or textured button as a documented component and it keeps contrast and a flat focus ring.

**CMP-15 · F · Buttons without states**
Detect: missing hover/focus-visible/active/disabled/loading. Fix: all states (see `components.md`). Loading keeps width, disables re-submit.

**CMP-16 · R · Icon-only buttons without labels**
Detect: icon buttons with no `aria-label` and no tooltip; ambiguous icons. Fix: accessible name + tooltip; text label for rare actions. No exception: an icon-only control always needs an accessible name; a tooltip alone is enough only for universally known icons.

**CMP-17 · R · Badge stacks**
Detect: 3+ badges/chips competing with a title ("PRO", "NEW", "HOT"). Fix: at most one meaningful status. OK when: a catalog genuinely needs two independent statuses (stock and discount), placed in fixed slots so they never compete with the title.

**CMP-18 · R · Modal for everything**
Detect: create/edit/settings flows in dialogs; dialogs on load; newsletter interstitials. Fix: inline editing, dedicated pages, side panels; dialogs only for interruption or focused short tasks. OK when: the task is short and interrupts nothing else (confirm, pick a date, quick view of a catalog item while keeping the list).

**CMP-19 · R · Tooltip abuse**
Detect: tooltips on everything, required info hidden in tooltips, no delay or long delay on every one. Fix: visible labels; tooltip for icon names and secondary detail; first delay ~500–700ms, subsequent instant. OK when: the hidden detail is secondary and the same information is reachable without hover on touch screens.

**CMP-20 · R · Toast as the only feedback**
Detect: success/error only in toasts that vanish; errors auto-dismiss. Fix: inline feedback where the action happened; toasts for background results; errors persist until dismissed. OK when: the result arrives in the background after the user left the place of the action.

**CMP-21 · R · Same component for different roles**
Detect: the same card used for nav, stats, alerts and content because it existed. Fix: components follow semantics. No exception: when roles differ, give them different components; reuse the tokens, not the role.

**CMP-22 · R · Carousel for core content**
Detect: features/testimonials hidden in auto-rotating carousels. Fix: show them; if a carousel is needed, user-controlled, with pause. OK when: the content is a gallery the visitor browses (rooms, products, a portfolio sequence) and moves only on user input, with visible position and keyboard support.

**CMP-23 · T · Hamburger on desktop**
Detect: primary nav hidden behind a menu on wide screens. Fix: visible nav when space exists. OK when: the site has very few destinations and an authored full-screen menu is part of the direction; the main action stays visible outside the menu.

**CMP-24 · R · Avatar/initials soup**
Detect: stacks of fake avatars ("Join 2,000+ makers") with stock faces. Fix: real people with permission, or remove. OK when: the faces are real members or customers who agreed, and the number is true.

**CMP-25 · R · Decorative toggles and controls**
Detect: switches/sliders in marketing mockups that do nothing. Fix: real interactive demo or static real screenshot. OK when: the control is part of a working demo the visitor can operate.

---

## LAY: Layout and composition

**LAY-01 · R · Template hero**
Detect: pill → centered giant headline → generic subline → two buttons → gradient/blob → logo strip. No product. Fix: lead with what only this product can show (real UI, result, object, place). Split or product-first composition. OK when: the headline is the product (a manifesto, a statement brand) and the composition, type and copy are specific enough to pass the swap test.

**LAY-02 · R · The landing formula**
Detect: hero → logos → 3 features → bento → testimonials carousel → pricing ×3 → FAQ → CTA band → 4-column footer, regardless of product. Fix: choose sections from the visitor's questions; cut what the product can't fill honestly. OK when: the visitor questions really come in that order for this product; then each section is still shaped by its content, not by the formula.

**LAY-03 · R · Bento grid of tinted tiles**
Detect: mosaic of unequal tiles, each a different tint, teasing features without a real workflow. Fix: show the product doing one real thing. OK when: dashboards whose tiles are real widgets with hierarchy.

**LAY-04 · R · 01 / 02 / 03 markers**
Detect: big numerals on sections that aren't a sequence. Fix: number only real ordered steps. OK when: the numbers mark a real sequence, chapters of a long story the visitor moves through, or indexes the visitor uses to navigate.

**LAY-05 · R · Everything centered**
Detect: every section a centered stack; long headlines centered. Fix: left-aligned reading edge; centered only for short, single-focus moments. OK when: the section is a short single-focus moment, or the whole composition is built on a central axis (one object in the middle, symmetric data around it) and long text still aligns left.

**LAY-06 · R · Identical section rhythm**
Detect: same padding, same heading-to-content gap, same composition in every section ("assembled from blocks"). Fix: one section leads; vary density and form by content; spacing varies intentionally. OK when: the page is a reference or catalog where predictable repetition helps scanning; then vary only what content needs.

**LAY-07 · R · Flat hierarchy**
Detect: zoom to 25% and every section is the same gray block; every heading same size. Fix: a clear lead per screen; supporting sections quieter. No exception: a page without a lead gives the visitor no starting point.

**LAY-08 · R · Three-column by reflex**
Detect: content forced into thirds. Fix: content decides: table for comparison, sequence for process, one dominant panel for focus. OK when: there are exactly three parallel items of equal weight and the comparison is the point (three plans, three formats); consider a table first.

**LAY-09 · R · Empty "minimal" space**
Detect: enormous padding, 100vh hero with one line, content pushed below the fold. Fix: space that groups, not space that pads; hero + headline + one sentence + action visible at 1280×800. OK when: emptiness is the message (a quiet first screen before one object or one sentence on a Persuade or Experience page) and the next step is visible or clearly signposted.

**LAY-10 · R · Excessive density**
Detect: every metric, badge, card at once; nothing leads. Fix: decide the user's first question; group; progressive disclosure. OK when: the users are experts who scan dense data daily (trading, monitoring, logistics); then density comes with strict alignment and one lead per region.

**LAY-11 · R · App squeezed into a marketing column**
Detect: dashboards in a centered 768–960px column. Fix: app shell: sidebar 240–280, fluid content capped 1440–1600, header 56–64. No exception for tools; a reading view inside an app may use a column.

**LAY-12 · F · Horizontal page overflow**
Detect: horizontal scroll at any width 320–1920. Fix: `min-width: 0`, `minmax(0,1fr)`, `overflow-wrap: anywhere`; `overflow-x: clip` on html/body as a final guard, never `overflow: hidden` to mask bugs, never `100vw` widths.

**LAY-13 · R · Unbounded measure at large screens**
Detect: at 1920 the text spans the screen or the layout stretches. Fix: container cap; gutters grow, not the measure. No exception for text; images and full-bleed media may span the screen.

**LAY-14 · R · Repeated CTA band after every section**
Fix: one closing action with new context. OK when: a long page has distinct audiences and each needs its own next step (buyer, partner, job seeker), with different words.

**LAY-15 · R · Four-column footer on a tiny site**
Detect: mostly empty link columns. Fix: one line: product, legal, contact. OK when: the site has many sections and the footer is a real sitemap people use.

**LAY-16 · R · Floating decorative cards around the hero**
Detect: tilted mini-cards ("+24% revenue") orbiting a screenshot. Fix: one real screenshot, legible. OK when: the cards show real states of the real product, readable, placed to explain how parts relate.

**LAY-17 · R · Token screenshot**
Detect: product image too small to read, or blurred behind gradients. Fix: show it at a size you can inspect; crop to the important part. No exception: if the product is worth showing, it is worth showing legibly.

**LAY-18 · R · Same layout as the last builds**
Detect: identical hero shape, section order and card style to other recent pages from the same agent. Fix: choose composition from content; vary hero type (split, product-first, statement, scene, editorial). OK when: the user wants a family of pages in one system; then vary content forms inside the system.

**LAY-19 · R · Sticky elements covering content**
Detect: sticky header + cookie bar + chat bubble + bottom CTA eating > 25% of a phone screen. Fix: one sticky element per edge; dismissible. No exception on phones; on desktop one sticky bar per edge.

**LAY-20 · R · Unequal left/right content edges**
Detect: text columns that start on different lines from section to section. Fix: one grid, consistent reading edge. OK when: an element deliberately breaks the grid as an accent (a photo bleeding off the edge, a pull quote) while running text keeps one edge.

**LAY-21 · T · Newspaper layout as a mask**
Detect: hairline rules between all blocks (more than 6 per screen), zero radius everywhere, 3+ narrow text columns, datelines or "issues" on a site that publishes nothing. `render-check` reports more than 6 rules on the first screen with no rounded corners or 3+ text columns; whether the site publishes is for you to judge. Fix: editorial devices serve content (long text, sections, authors); without it use a plain grid with one strong type decision. OK when: media, magazine, archive, regular publications, or a brand with newspaper history.

---

## IMG: Imagery, icons, illustration

**IMG-01 · F · Emoji as icons**
Detect: 🏠 📥 ⚙️ in nav, buttons, feature lists. Fix: one icon set.

**IMG-02 · R · Mixed icon sets/weights**
Detect: Lucide + Heroicons + Font Awesome, mixed stroke widths and fills. Fix: one set, consistent size grid (16/20/24) and stroke. No exception inside one interface; a brand pictogram set and a UI icon set may coexist when each has one role.

**IMG-03 · R · Sparkles = AI**
Detect: ✨/sparkle icons on every AI-ish feature and button. Fix: a functional icon (wand only if the brand insists), or a word. OK when: the sparkle is the brand mark of a named feature and appears once.

**IMG-04 · R · Decorative icon on every heading/list item**
Detect: icons that add no meaning. Fix: remove; keep icons for scanning, recognition, or actions. OK when: icons are a scanning aid in long lists of distinct types (file types, amenities, product categories).

**IMG-05 · R · Abstract 3D blobs, orbs, floating cubes, robots, brains, glowing grids**
Fix: show the product, the outcome, or the real world it lives in. Why: generic shapes say nothing about the product and look like every AI landing. OK when: the 3D object comes from the product world (the product itself, its material, a mechanism, a place, a data model) and has a job, such as explaining structure, letting the visitor inspect the object, or carrying one authored moment. See `3d-and-spatial.md`.

**IMG-06 · R · Mixed picture styles**
Detect: 3D hero + flat cartoon people + stock photo below. Fix: one picture style for the whole product. OK when: the styles have separate, stated roles (product renders for catalog items, photography for people and places) under one grading and palette.

**IMG-07 · F · Fake product mockups**
Detect: UI mockups with features/data the product doesn't have; a mock of a product that exists and could be captured. Fix: real screenshots.

**IMG-08 · F · AI-image artifacts shipped**
Detect: mangled hands, garbled text inside images, impossible devices, melted logos. Fix: regenerate without text, crop, or replace.

**IMG-09 · R · Text baked into images**
Fix: real HTML text over/near images. OK when: the text is part of a real artifact (packaging, a sign, a document scan) and the same information exists as HTML.

**IMG-10 · R · Crude placeholder logo/mascot**
Detect: rounded square with a sparkle, primitive-shape mascot, gradient tile "logo". Fix: a real mark, or a clean wordmark. No exception: use the real mark or a wordmark.

**IMG-11 · F · Uncredited or unlicensed images**
Detect: photos with no license, logos of companies you have no relationship with. Fix: licensed, credited assets; real customers only.

**IMG-12 · R · Stock photos passed as the team/product/customers**
Fix: real photos, or none. No exception: stock may illustrate a theme, never stand in for real people or products.

**IMG-13 · R · Empty image slots and big gradient placeholders**
Detect: gray boxes, ≥ 300×200 gradient rectangles with nothing inside. Fix: real asset, or a deliberate empty slot sized and noted in the report (not on the page). OK when: an honest, sized slot marks content that the client will supply, labelled in the report and, in a demo, as a sample.

**IMG-14 · R · Geometric masks faking organic edges**
Detect: circles/blobs clipping a photo subject. Fix: proper cutout or plain rectangle. OK when: the shape is a deliberate, repeated element of the identity (an arch, a capsule, a window) used as a frame, not to fake a cutout.

**IMG-15 · R · Drawn SVG scenes past icon size**
Detect: agent-drawn SVG illustrations of people, devices, scenes. Fix: real illustration/photo, or a crisp diagram that explains something. OK when: the illustration is drawn in a coherent authored style that the direction calls for (line drawings, technical diagrams, maps, a pattern from the identity) and is checked at full size.

**IMG-16 · F · Missing alt text / wrong alt**
Fix: meaningful `alt` for content images; `alt=""` for decorative. `render-check` reports a missing `alt` as Floor and an alt that is only a file name or a generic word ("image", "IMG_1234.jpg") as Taste; `alt=""` is never reported.

---

## MOT: Motion

**MOT-01 · F · `transition: all`**
Fix: name properties: `transition: background-color 150ms, transform 150ms`.

**MOT-02 · F · Animating layout properties**
Detect: animating width/height/top/left/margin/padding. Fix: `transform`/`opacity`; FLIP; `grid-template-rows` or `interpolate-size` for height where supported.

**MOT-03 · F · No reduced-motion path**
Detect: motion without `prefers-reduced-motion` handling. Fix: fewer, gentler animations (keep opacity/color, drop movement). Never a global `0.01ms` kill that skips final states.

**MOT-04 · R · Looping attention motion**
Detect: pulse, ping, breathing glow, shimmer on static content, floating elements, marquee logos, gradient shifts. Fix: remove; motion only on change. Anything moving > 5 s needs a pause control. OK when: the loop shows a live process (recording, streaming) or is an ambient video or scene the user can pause, with a still frame under reduced motion.

**MOT-05 · R · Fade-in on every section on scroll**
Detect: reveal-on-scroll for every block; content invisible without JS. Fix: content visible at rest; at most one authored entrance per page. OK when: an Experience or Persuade page has one authored scroll sequence; content stays visible without JS and under reduced motion.

**MOT-06 · R · Bouncy/overshoot easing on UI**
Detect: `cubic-bezier(.68,-.55,.27,1.55)`, `ease-in-out-back`, spring bounce > 0.3. Fix: strong ease-out (`cubic-bezier(0.23,1,0.32,1)`). OK when: drag release with momentum; playful brand moments, once.

**MOT-07 · R · `ease-in` on UI**
Fix: ease-out for enter/exit, ease-in-out for on-screen movement. OK when: an element leaves the screen for good and nothing waits for it.

**MOT-08 · R · Slow UI**
Detect: > 300ms on hover/menus/tooltips; 600ms+ modals. Fix: press 100–160, tooltip 125–200, dropdown 150–250, modal/drawer 200–400 (≤ 500). OK when: the motion is a scene transition on a showcase page, not a control the user operates repeatedly.

**MOT-09 · R · Scale-up hover on cards and everything**
Detect: `hover:scale-105` everywhere, tilt, magnetic buttons, cursor followers, glow-on-hover. Fix: one subtle hover signal per element (color step, 1–2px lift, border darken, or a link arrow shifting a few pixels). OK when: a gallery or catalog item invites inspection (a product turns, a photo reveals detail) and the effect is one per element, tied to the object.

**MOT-10 · R · Animating keyboard/frequent actions**
Detect: command palette, shortcuts, list navigation animate open/close. Fix: no animation for 100+/day actions. No exception for actions used many times a day.

**MOT-11 · R · `scale(0)` entrances; center origin on popovers**
Fix: start at `scale(0.95)` + `opacity: 0`; `transform-origin` at the trigger. Modals stay centered. No exception: start at 0.9–0.95, not zero.

**MOT-12 · R · Parallax and scroll-jacking**
Detect: parallax text, smooth-scroll libraries hijacking wheel, pinned scrollytelling on product pages. Fix: native scroll. Why: hijacked scroll breaks reading speed, find-in-page, keyboard and assistive tech; parallax text strains reading. OK when: a showcase or storytelling page needs an authored scroll scene (a product revealed in stages, a journey through a place); native scroll stays in control, the scene is skippable, text stays still, and reduced motion gets a static sequence. See `motion.md` §12 and `visual-storytelling.md`.

**MOT-13 · R · Animated counters for unsupported numbers**
Detect: numbers counting up to invented stats. Fix: static real numbers. OK when: the number is real, sourced, and the count-up runs once, short, and not under reduced motion.

**MOT-14 · F · Fake progress / fake loading**
Detect: progress bars on timers, artificial delays, skeletons for instant content. Fix: real progress or none.

**MOT-15 · F · Auto-rotating content with no pause**
Fix: pause on hover/focus, controls, or don't auto-rotate.

**MOT-16 · F · Flashing > 3 times per second**
Fix: remove.

**MOT-17 · R · Uniform stagger, long stagger, blocking stagger**
Detect: 150ms × 12 items; interaction blocked until it finishes. Fix: 30–80ms steps, ≤ 6 items, total ≤ ~300ms in product UI. OK when: a showcase sequence plays once on a page whose job is the experience, and never blocks input.

**MOT-18 · R · Exit as slow as enter**
Fix: exits ~60–75% of enter duration. No exception for UI; scene transitions may mirror their entrance.

**MOT-19 · T · Keyframes on rapidly re-triggered UI**
Fix: transitions (interruptible), not keyframes. OK when: the keyframe is a one-off scene animation that cannot be re-triggered mid-flight.


**MOT-20 · R · Fading focus ring**
Fix: focus ring appears instantly. No exception.

**MOT-21 · R · Animation in a file with no reduced-motion path**
Detect: the project handles `prefers-reduced-motion` somewhere, but a file with keyframes, `animate-*`, a motion library or `.animate()` has no local guard and the project has no global reset covering `*`. Fix: a local `motion-reduce:` / `useReducedMotion` path, or one global `@media (prefers-reduced-motion: reduce)` reset. OK when: the animation is a non-essential opacity/color change or a global reset exists.

**MOT-22 · R · One-screen document with long content**
Detect: scrolling driven by script: document height equals window height, content changes on wheel or touch with preventDefault; page search, anchors, Page Down and the phone gesture stop working. `render-check` turns the wheel at desktop width and reports a prevented wheel on a page with no native scroll whose content changes or waits off screen. Fix: native scroll; soft snapping if needed (`scroll-snap-type: y proximity`). OK when: a full-screen story or presentation with next/skip buttons and the same text in HTML.

---

## UX: Interaction, states, feedback

**UX-01 · F · Dead buttons and links**
Detect: controls that do nothing, `href="#"`. Fix: wire it, or remove it.

**UX-02 · F · Hover-only controls**
Detect: actions visible only on hover (row menus, "•••"). Fix: always visible on touch; keyboard reachable.

**UX-03 · F · Missing states**
Detect: no empty, loading, error, success, disabled, partial, offline, no-permission states. Fix: design each (see `states-and-feedback.md`).

**UX-04 · R · Spinner for everything**
Fix: skeleton matching final layout for content > ~300ms; inline progress for actions; nothing for < 150ms.

**UX-05 · F · Lost input**
Detect: form data lost after validation error, navigation, or failed submit. Fix: preserve input, drafts.

**UX-06 · F · No confirm/undo for destructive actions**
Fix: undo for reversible, confirm with object name for irreversible ("Delete 'Q3 report'?").

**UX-07 · R · Confirmation for harmless actions**
Fix: just do it; offer undo.

**UX-08 · F · Double submit**
Fix: pending state, disabled button, idempotent handler.

**UX-09 · R · Unclear save state**
Fix: "Saving…" → "Saved 2 min ago"; unsaved-changes guard.

**UX-10 · R · Errors that expose internals**
Detect: stack traces, "undefined", raw JSON, error codes only. Fix: human message + recovery; details behind "Show details".

**UX-11 · R · Context reset**
Detect: sort/filter/page/scroll reset after an action or back navigation. Fix: keep state in URL; restore scroll.

**UX-12 · R · Unclear current location**
Detect: no active nav state, no title, no breadcrumb in deep pages. Fix: answer: where am I, where can I go, how do I get back.

**UX-13 · R · Too many choices at once**
Detect: > 4–5 options per decision, > 5 top-level nav items, 3+ primary actions. Fix: one primary, 1–2 secondary, rest in a menu.

**UX-14 · R · Onboarding tours instead of good empty states**
Fix: empty states that teach by doing; tours only for genuinely new paradigms.

**UX-15 · R · Interstitials on load**
Detect: newsletter/cookie/chat modals blocking first view. Fix: inline, non-blocking.

**UX-16 · F · Fake send**
Detect: form shows "Sent!" with no request behind it. Fix: real endpoint, or text saying the form isn't connected.

**UX-17 · R · Optimistic updates without rollback**
Fix: revert + explain on failure.

**UX-18 · R · Window over content before any action**
Detect: after 1-2 screens of scrolling with no clicks, a discount, subscription or confirmation dialog covers more than half the screen (almost all of it at 390 px). `render-check` scrolls two screens at the narrowest width without clicking and reports a new fixed or modal element over half the screen; a window on a longer timer is not caught. Fix: put the offer in the page as a block or strip; a legally required confirmation shows once and is remembered. OK when: a legally required gate (age, professional audience), short, one action.

---

## FRM: Forms

**FRM-01 · F · Placeholder as label**
Fix: visible label above the field.

**FRM-02 · F · Inputs < 16px on mobile**
Fix: 16px input text (prevents iOS zoom).

**FRM-03 · R · Validation while typing / only on submit with no location**
Fix: validate on blur/after interaction (`:user-invalid`), summarize on submit and focus the first error.

**FRM-04 · F · Errors not tied to fields**
Fix: message next to the field, `aria-describedby`, `aria-invalid`.

**FRM-05 · R · Missing autocomplete/inputmode/types**
Fix: `type=email|tel|url`, `autocomplete`, `inputmode`, `enterkeyhint`.

**FRM-06 · R · Too many fields**
Fix: ask only what's needed now; defer the rest.

**FRM-07 · R · Required/optional ambiguity**
Fix: mark the minority (usually "optional").

**FRM-08 · R · Custom controls replacing native without parity**
Detect: fake selects/checkboxes without keyboard and screen-reader support. Fix: native first; APG patterns if custom. OK when: the user or the design system asks for a custom control and it has full parity: keyboard, role, name, state, visible focus.

**FRM-09 · R · Disabled submit with no explanation**
Fix: enabled button that explains what's missing on press, or inline guidance.

**FRM-10 · R · Password rules hidden until failure**
Fix: show rules up front; allow paste and show/hide.

---

## DAT: Dashboards, data, tables

**DAT-01 · R · Dashboard of nothing**
Detect: KPI row + line chart + donut + bar chart answering no question. Fix: start from the user's top 3 questions; one dominant view.

**DAT-02 · R · Decorative sparklines and mini-bars in every stat card**
Fix: label + figure + delta with comparison ("+12% vs last month"); sparkline only if the trend matters.

**DAT-03 · R · Equal-size competing charts**
Fix: one main chart (≥ 2/3 content width, ~280–360px tall), supporting views smaller.

**DAT-04 · F · Charts without units, period, source, or axis labels**
Fix: title as a question/answer, units, timeframe, source, baseline.

**DAT-05 · R · Rainbow series, glowing bars, gradient fills**
Fix: one accent series + neutrals; categorical palette only for real categories; colorblind-safe.

**DAT-06 · R · Chart type for looks**
Detect: donuts with 9 slices, 3D charts, radar for non-comparable axes. Fix: bars for comparison, lines for time, tables for exact values.

**DAT-07 · R · Deltas without baseline**
Detect: "+12%" with no comparison period. Fix: state the comparison.

**DAT-08 · F · Fake trends and fake data presented as real**
Fix: real data or clearly labelled sample data.

**DAT-09 · R · Tables without alignment rules**
Detect: centered numbers, mixed date formats, wrapping headers. Fix: numbers right-aligned with tabular figures, text left, one date format, headers never wrap.

**DAT-10 · R · Zebra + borders + shadows on tables**
Fix: horizontal rules only, or zebra only; sticky header; row hover.

**DAT-11 · R · Filters with no visible state**
Fix: active filter chips, result count, one-click reset; state in URL.

**DAT-12 · R · Tables that just shrink on mobile**
Fix: priority columns, horizontal scroll inside the table container with sticky first column, or card rows.

**DAT-13 · R · Uppercase day labels, mono everything, neon axes**
Fix: muted grid, readable labels, sentence case.

**DAT-14 · R · Metrics without decisions**
Fix: each metric links to the action/drill-down it informs.

**DAT-15 · R · Status badges with undefined meanings**
Fix: legend/tooltip; consistent status vocabulary and colors.

---

## MOB: Mobile and native

**MOB-01 · F · Touch targets too small**
Fix: ≥ 44×44 pt (iOS), ≥ 48×48 dp (Android), ≥ 44px web (WCAG 2.5.8 minimum 24px with spacing).

**MOB-02 · R · Web UI ported to native**
Detect: hover states, web-style nav bars, custom back buttons, centered marketing layouts in an app. Fix: platform navigation, gestures and controls.

**MOB-03 · R · iOS app in Android skin (or vice versa)**
Detect: iOS-style chevrons and sheets on Android, Material FABs on iOS. Fix: platform conventions per OS, or a coherent cross-platform system that respects back behavior.

**MOB-04 · F · Ignoring safe areas**
Detect: content under notch/home indicator; fixed bars without `env(safe-area-inset-*)`. Fix: safe-area padding.

**MOB-05 · F · `100vh` layouts on mobile web**
Fix: `100dvh` (app shells) / `100svh` (heroes).

**MOB-06 · R · Sticky hover on touch**
Fix: hover styles inside `@media (hover: hover) and (pointer: fine)`.

**MOB-07 · F · Zoom disabled**
Detect: `user-scalable=no`, `maximum-scale=1`. Fix: never disable zoom.

**MOB-08 · R · Keyboard covering inputs**
Fix: keyboard avoidance, `interactive-widget=resizes-content`, scroll field into view.

**MOB-09 · R · Desktop typography on phones**
Detect: 72px headlines wrapping to 6 lines at 390. Fix: fluid `clamp()`; hero 36–44px on phones.

**MOB-10 · R · Primary actions out of thumb reach**
Fix: bottom placement for frequent actions; sticky bottom bar for the one main action.

**MOB-11 · R · Gestures without visible alternatives**
Fix: swipe actions also available via buttons/menus.

**MOB-12 · R · Ignoring Dynamic Type / OS text scale**
Fix: scale with system text size; layouts that reflow at 200%.

**MOB-13 · R · Laggy taps**
Fix: `touch-action: manipulation`; respond on pointer-down where appropriate; avoid JS-blocking handlers.

**MOB-14 · R · Fake haptics, sound, or springs everywhere**
Fix: haptics for confirmations and boundaries only.

---

## A11Y: Accessibility

**A11Y-01 · F · Contrast failures**
Fix: text ≥ 4.5:1 (large ≥ 3:1), UI components and focus indicators ≥ 3:1, both themes.

**A11Y-02 · F · No visible focus**
Detect: `outline: none` without replacement. Fix: `:focus-visible` ring ≥ 2px, ≥ 3:1, offset, instant.

**A11Y-03 · F · Clickable divs**
Fix: `<button>`, `<a href>`; or role + tabindex + key handlers.

**A11Y-04 · F · Missing accessible names**
Fix: labels on inputs, `aria-label` on icon buttons, `alt` on images.

**A11Y-05 · F · Keyboard traps and broken dialogs**
Fix: native `<dialog>` or APG pattern: focus moves in, is contained, returns on close, Esc closes.

**A11Y-06 · F · Broken heading outline and landmarks**
Fix: one `h1`, no skipped levels, `header/nav/main/footer`.

**A11Y-07 · R · ARIA that contradicts behavior**
Fix: no ARIA over wrong ARIA; native elements first.

**A11Y-08 · R · Live updates not announced / over-announced**
Fix: `aria-live="polite"` for status, `role="alert"` only for urgent errors.

**A11Y-09 · F · Text clipped at 200% zoom / larger text spacing**
Fix: no fixed heights on text containers; reflow at 320px.

**A11Y-10 · R · Ignored user preferences**
Fix: honor `prefers-reduced-motion`, `prefers-contrast`, `prefers-reduced-transparency`, `forced-colors`, `prefers-color-scheme`.

**A11Y-11 · F · Tab order ≠ visual order**
Detect: positive `tabindex`, CSS reordering. Fix: DOM order = reading order.

**A11Y-12 · R · Letter-spacing made of spaces**
Detect: a word typed with spaces between letters ("G O L D") to get tracking; screen readers spell it out and page search misses it (4+ single letters in a row). `slop-scan` reports it in visible text of markup and JSX, not in script strings. Fix: the plain word plus `letter-spacing`. No exception.

---

## RSP: Responsive

**RSP-01 · R · Desktop layout shrunk to mobile**
Fix: recompose for phones: reading order, priorities, bottom actions.

**RSP-02 · F · Sidebar crushing content on narrow screens**
Fix: collapse to drawer/rail below ~1024px.

**RSP-03 · F · Button labels wrapping or clipping**
Fix: `white-space: nowrap` + shorter copy; min-width instead of fixed width.

**RSP-04 · R · Fixed pixel widths and heights**
Fix: intrinsic sizing, `min()`/`max()`/`clamp()`, container queries.

**RSP-05 · R · Breakpoints tested at one width**
Fix: 320, 390, 768, 1024, 1440, 1920 (+ 200% zoom).

**RSP-06 · R · Images without dimensions/aspect-ratio**
Fix: `width/height` or `aspect-ratio` (prevents layout shift).

---

## TRU: Trust, honesty, legal

**TRU-01 · F · Fabricated testimonials, reviews, logos, case studies, awards**
Fix: real, attributable (name, role, company, permission), or nothing.

**TRU-02 · F · Fake scarcity and urgency**
Detect: countdowns that reset, "Only 3 left!", "12 people viewing". Fix: remove.

**TRU-03 · F · Unverifiable compliance/security badges**
Detect: SOC 2, GDPR, HIPAA, ISO badges without actual certification. Fix: remove or link to proof.

**TRU-04 · R · Logo wall implying unexplained relationships**
Fix: only customers with permission; say what the relationship is.

**TRU-05 · F · Dark patterns**
Detect: pre-checked consent, confirm-shaming ("No thanks, I hate saving money"), hidden cancel, roach motels. Fix: symmetric choices, clear cancellation.

**TRU-06 · R · Missing legal/contact basics**
Detect: no privacy policy, terms, refund policy, company/contact info where money or data is involved. Fix: add them.

**TRU-07 · R · Fake live indicators and activity feeds**
Detect: "Sarah from Berlin just signed up" generated client-side. Fix: remove.

**TRU-08 · R · Metadata describing a different page**
Detect: copied `og:title`, default favicon, "React App" title. Fix: page-specific title, description, OG image, favicon.

**TRU-09 · R · Age gate combined with data collection**
Detect: entering the site requires a birth date together with name and email, or a newsletter signup. `slop-scan` reports a form with a birth-date field, an email, name or signup field and age wording; a form with a password is an account sign-up and is left alone. Fix: the gate is one sentence and one button; the subscription is separate and optional. No exception: never in one form.

---

## PRF: Performance

**PRF-01 · R · Too many fonts/weights/icon sets**
Fix: ≤ 2 families, ≤ 4 font files, subset, `font-display: swap`, preload the critical one, metric-matched fallback.

**PRF-02 · R · Oversized images**
Fix: AVIF/WebP, responsive `srcset/sizes`, lazy below the fold, explicit dimensions.

**PRF-03 · R · Expensive effects**
Detect: large animated blurs, many `backdrop-filter` layers, multiple WebGL canvases. Fix: blur ≤ 20px (2–5 usually enough), ≤ 1 WebGL context per view on non-tech products.

**PRF-04 · F · Layout shift**
Fix: reserved space for images, ads, async content, fonts. CLS < 0.1.

**PRF-05 · R · Heavy dependencies for cosmetics**
Detect: animation/3D libraries for a fade; icon library imported whole. Fix: CSS; tree-shaken imports.

**PRF-06 · R · Slow interactions**
Fix: INP < 200ms; yield long tasks; no layout thrash in handlers.

---

## SYS: Tokens, consistency, code

**SYS-01 · R · Arbitrary values**
Detect: `mt-[13px]`, `gap: 22px`, `padding: 18px 30px`, `2.3rem` off-scale. Fix: spacing scale tokens.

**SYS-02 · R · Radius chaos**
Detect: 4 → 6 → 8 → 12 → 16 → 24 → full used ad hoc; inner radius ≥ outer. Fix: 2–3 radii by size; concentric rule `inner = outer − padding` (min 2–4px).

**SYS-03 · R · Shadow chaos**
Detect: 5 different shadows. Fix: 0–2 elevation tokens.

**SYS-04 · R · Raw colors outside tokens**
Detect: hex/rgb literals in components. Fix: semantic tokens (`--color-text-secondary`, `--surface-raised`).

**SYS-05 · R · Values used once**
Detect: a radius, gap, size or color appearing a single time. Fix: snap to the scale (a one-off is usually a mistake).

**SYS-06 · R · Untouched component-library defaults**
Detect: shadcn/MUI/Bootstrap/Material defaults shipped as the brand (see `stack-specific-tells.md`). Fix: theme tokens; own the defaults.

**SYS-07 · R · Duplicate components**
Detect: three button implementations, `Card2`, `NewModal`. Fix: one component with variants.

**SYS-08 · R · Placeholder naming**
Detect: `Section1`, `FeatureCard3`, `TODO`, `test` content in shipped code. Fix: semantic names.

**SYS-09 · F · Imports of nonexistent packages / invented APIs**
Fix: verify every import and API exists; build passes.

**SYS-10 · R · Theme tokens diverge between light and dark**
Fix: same token names, both themes designed and checked.

**SYS-11 · R · z-index wars**
Detect: `z-[9999]`. Fix: z-index ladder tokens (base, raised, dropdown, sticky, overlay, modal, toast, tooltip).

**SYS-12 · R · Browser surfaces left default**
Detect: default blue selection, default scrollbars on a themed dark UI, default caret, `accent-color` unset. Fix: theme `::selection`, `caret-color`, `scrollbar-color`, `accent-color`, underline offset.

---

## PAGE: Whole-page integrity (render-check)
Reported by `render-check.mjs` in its page-integrity section. They are judgment prompts: look at the page, then decide.

**PAGE-01 · R · Heading outline broken**
Detect: no `h1`, several `h1`, or skipped heading levels. Fix: one `h1`, levels in order, headings that summarize the page. OK when: a documented app shell where the `h1` is deliberately visually hidden but present.

**PAGE-02 · T · Several solid buttons on the first screen**
Detect: more than two solid-filled buttons in the first viewport. Fix: one primary action; demote the rest to secondary or text style. OK when: a tool with several equal primary actions by design (editor toolbar).

**PAGE-03 · T · Same-shaped sections repeated**
Detect: three or more consecutive sections with the same structure. Fix: vary form to fit the content or merge sections. OK when: the content is a real repeating set (pricing tiers, changelog).

**PAGE-04 · T · Value drift**
Detect: far more distinct font sizes, text colors, radii or shadows than a design system defines. Fix: snap to tokens; compare with `slop-scan --inventory`. OK when: an art-directed page with a documented reason.

**PAGE-05 · R · Meaning only inside a scene**
Detect: the headline, product or main message exists only inside `<canvas>` or WebGL; with WebGL off, a weak GPU or `prefers-reduced-motion` the visitor sees a background, a mark or a loader (no `h1` or visible text over 20 characters in the first screen while a canvas covers over half of it). `render-check` measures this at every width. Fix: text and actions in HTML; an image with the same content in place of the scene; the scene starts on top after a support check. OK when: a browser game or tool where the scene is the product, with a description and a result frame beside it.

## WRT: Writing (prose)
Writing patterns live in `references/writing/ai-writing-patterns.md` (WRT-01 to WRT-16, same Detect / Fix / OK-when format). Run `slop-scan.mjs --writing` for the lexical and statistical signals. UI-string copy stays in CPY above.

## Combination signals

Strongest evidence of an unedited, generic result, report these as a combined finding:
- Generic visuals **plus** generic copy (COL-01/LAY-01 + CPY-01/CPY-02).
- Polished happy path **with no real states** (UX-03).
- Attractive screenshot **over brittle implementation** (RSP-*, A11Y-*, UX-01).
- Template structure **plus** invented proof (LAY-02 + CPY-09/TRU-01).
- **Swap test fails**: replace the product name with a competitor's, if the page still fits, the direction is missing.
- **Mirror test fails**: the page has the same shape as the agent's last three pages.

## Community hypothesis list

A widely shared 30-item "AI slop" list. Treat as hypotheses, each mapped to the entry that says when it's a real problem:

sharp gradients (COL-01/05) · Lucide icons (IMG-02/04: the set is fine, indiscriminate use isn't) · pure white background (COL-14) · rainbow colors (COL-11) · shadows on everything (COL-09) · three cards in a row (CMP-01) · emojis (CPY-07, IMG-01) · liquid glass (COL-07) · long em dashes (CPY-06) · Inter/Geist/Grotesk (TYP-01) · side stripe beside text (CMP-07) · fake reviews (TRU-01) · bento grid (LAY-03) · decorative terminal (CMP-11) · "it's not X, it's Y" (CPY-03) · checkmark lists (CMP-01/IMG-04 — fine for real feature comparisons) · three pricing tiers (fine for three real plans; CPY-20) · no live demo (LAY-01/IMG-07) · rounded corners everywhere (CMP-06, SYS-02) · purple on black (COL-03) · no skeleton loaders (UX-04 — only when loading is slow and structure known) · blurred blobs (COL-06) · dot-grid background (COL-17) · sparkle icons (IMG-03) · animated arrows (only a looping bounce is MOT-04; one shift on hover or focus is fine) · no concrete offer (CPY-02/08) · no privacy policy (TRU-06) · hover on everything (MOT-09) · neon (COL-15) · boring pastel palette (COL-13).
