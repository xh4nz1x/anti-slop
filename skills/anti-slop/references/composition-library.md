# Composition library

> **TL;DR**
> - Sixteen ways to compose a screen beyond "big headline and cards". Pick from the content and the idea (`art-direction.md`), not from this list's order. It is a vocabulary, not a template catalog.
> - Each entry: structure, use for, strengths, weaknesses, how to build it, what happens on a phone.
> - A page usually combines 3–5 forms and alternates density (`visual-storytelling.md` §3). The same form twice in a row needs a reason.

## Contents
1. Asymmetric grid · 2. Editorial layout · 3. Magazine spread · 4. Full-screen photograph · 5. Large object · 6. Layered composition · 7. Overlapping objects · 8. Breaking the grid · 9. Split screen · 10. Horizontal sequence · 11. Unusual gallery · 12. Visual diagram · 13. Authored graphics · 14. Type-led composition · 15. Interactive composition · 16. Technical and information composition · 17. Choosing and combining

## 1. Asymmetric grid
- **Structure:** 12 columns split 5/7, 4/8 or 3/9; the heavier side holds the lead, the lighter side text or data. Vertical offsets between columns.
- **Use for:** feature explanation, about pages, case studies, any content where one item matters more.
- **Strengths:** reads as designed; creates direction for the eye; tolerates uneven content lengths.
- **Weaknesses:** needs a real hierarchy; with two equal items it looks arbitrary.
- **Build:** `grid-template-columns: repeat(12, minmax(0,1fr))`; place items by line numbers; offset with `margin-block-start` on one column, not with empty rows.
- **Phone:** single column; the lead goes first unless the text must be read before the image makes sense.

## 2. Editorial layout
- **Structure:** a reading column of 60–75 characters, wide margins with captions, notes and small images, pull quotes that cross into the margin.
- **Use for:** stories, research, long product explanations, culture, professional services that sell expertise.
- **Strengths:** trustworthy, calm, carries long text well.
- **Weaknesses:** slow for scanning; needs real text worth reading.
- **Build:** a named-line grid (`[full-start] 1fr [content-start] minmax(0, 65ch) [content-end] 1fr [full-end]`); margin notes with `grid-column: content-end / full-end`.
- **Phone:** margin notes move inline under their paragraph, styled smaller; pull quotes stay but shrink.

## 3. Magazine spread
- **Structure:** two pages side by side: a dominant image page and a type page with headline, standfirst and columns; or one image across both with type set into a calm area.
- **Use for:** brand stories, real estate, hospitality, launches, chapters of a long page.
- **Strengths:** strong first impression; mixes emotion and information in one screen.
- **Weaknesses:** depends on photography quality; can look like print pasted onto the web.
- **Build:** a 2-column grid with `min-height: 100svh`; image with `object-fit: cover` and a set `object-position`; type in a constrained measure.
- **Phone:** image first at 4:5 or 1:1, then type; don't squeeze the spread into one screen.

## 4. Full-screen photograph
- **Structure:** one image fills the viewport; text sits on a calm area chosen in the photo, not on a gradient scrim.
- **Use for:** places, hotels, landscapes, architecture, a product in its setting.
- **Strengths:** immediate sense of place; few elements.
- **Weaknesses:** heavy LCP; contrast over a photo is fragile; useless without a good photograph.
- **Build:** `<img fetchpriority="high">` with `srcset`; art-direct crops with `<picture>` per breakpoint; check text contrast on the actual pixels.
- **Phone:** separate vertical crop; the subject must survive; text may move below the image.

## 5. Large object
- **Structure:** one object (product, part, package, device) at a scale larger than life, often centred, with information arranged around it.
- **Use for:** physical products, FMCG, hardware, materials, anything whose form sells it.
- **Strengths:** the product is the identity; works without much copy.
- **Weaknesses:** needs a cut-out or render of high quality; symmetry gets static over many screens.
- **Build:** transparent WebP/AVIF or a render; data placed in a grid around the object's axis; a sticky object with content scrolling past for one sequence only.
- **Phone:** object first, data below in a list; don't keep the object sticky if it covers text.

## 6. Layered composition
- **Structure:** background field, middle image, foreground type or detail, each on its own plane, sometimes moving at different speeds.
- **Use for:** atmosphere, depth (literal or figurative), showcase pages.
- **Strengths:** depth without 3D; rich with few assets.
- **Weaknesses:** text legibility; parallax can cause discomfort; complex on small screens.
- **Build:** a grid with all layers in one cell (`grid-area: 1/1`), `z-index` per layer, `isolation: isolate`; optional scroll-linked `translate` on one layer only.
- **Phone:** reduce to two layers; no motion under reduced motion.

## 7. Overlapping objects
- **Structure:** image overlaps a colored field or another image; a card overlaps a photo edge; type crosses an image boundary.
- **Use for:** connecting two pieces of content, adding depth to otherwise flat sections.
- **Strengths:** breaks the box-on-box look; ties sections together.
- **Weaknesses:** overlaps can hide content at some widths.
- **Build:** negative margins or shared grid cells; verify at every width; never overlap interactive elements.
- **Phone:** reduce overlap to 16–32 px or remove it.

## 8. Breaking the grid
- **Structure:** one element leaves the grid on purpose: a photo bleeds off the edge, a word runs larger than its column, a line crosses sections.
- **Use for:** an accent in an otherwise strict layout.
- **Strengths:** a strong, memorable move with one element.
- **Weaknesses:** one break is an accent, many are chaos. Horizontal overflow risk.
- **Build:** `grid-column: content-start / full-end`; `overflow-x: clip` on the section; check 320 px.
- **Phone:** keep the break if it fits; otherwise align to the edge.

## 9. Split screen
- **Structure:** two halves with different roles: image and text, two audiences, before and after, sticky media and scrolling text.
- **Use for:** comparisons, dual audiences (buyers and partners), product detail with gallery.
- **Strengths:** clear; easy to scan; a sticky half keeps context.
- **Weaknesses:** 6/6 can look default; long scrolling halves desynchronise.
- **Build:** grid 2 columns; `position: sticky; top: 0; height: 100svh` on the media side.
- **Phone:** stack; the sticky side becomes a short image above its text.

## 10. Horizontal sequence
- **Structure:** content moves sideways: a row the user swipes or drags, or a section pinned while its content scrolls horizontally.
- **Use for:** stages of a process, a timeline, a collection, chapters.
- **Strengths:** feels like a journey; saves vertical space.
- **Weaknesses:** hides content; pinned horizontal scroll breaks find-in-page, keyboard and expectations.
- **Build:** prefer native `overflow-x: auto` with `scroll-snap-type: x mandatory` and visible controls. Pinned scroll-driven sequences only on showcase pages, with a skip link and a vertical fallback under reduced motion.
- **Phone:** native swipe with a visible next item edge and position indicator.

## 11. Unusual gallery
- **Structure:** mixed sizes in a rhythm (large, small, small, wide), a filmstrip, a stacked deck, a grid with captions as part of the composition.
- **Use for:** portfolios, products, places, projects.
- **Strengths:** avoids the uniform card grid; tells the eye where to start.
- **Weaknesses:** needs enough good images; masonry can confuse reading order.
- **Build:** grid with `grid-auto-flow: dense` only when order doesn't matter; explicit spans for a fixed rhythm; consistent caption style.
- **Phone:** two columns at most, or one with every third image full width.

## 12. Visual diagram
- **Structure:** a schema replaces paragraphs: a flow, a cross-section, a map, a system with labelled parts.
- **Use for:** industrial, engineering, logistics, SaaS architecture, medical processes, anything with parts and relations.
- **Strengths:** explains faster than text; looks specific to the business.
- **Weaknesses:** needs accurate information; small labels on phones.
- **Build:** SVG with real text, `viewBox`, labels as `<text>` or HTML positioned over it; describe the diagram in text for screen readers.
- **Phone:** simplify; turn into a stepped vertical sequence or allow pinch-zoom on the figure.

## 13. Authored graphics
- **Structure:** a drawn system (line illustration, pattern from the logo, a mascot, hand-made map) carries part of the composition.
- **Use for:** brands with warmth or craft, residential projects, education, places with history.
- **Strengths:** unique by definition; holds a page together.
- **Weaknesses:** needs a consistent style and real drawing skill; agent-drawn scenes of people look crude (IMG-15).
- **Build:** SVG with one stroke weight and palette; illustrations as `<img>` for caching; patterns as CSS backgrounds.
- **Phone:** fewer and larger elements.

## 14. Type-led composition
- **Structure:** the headline or a single word is the image: very large type, cropped letters, a column of numbers, a typographic index.
- **Use for:** manifestos, agencies, culture, events, products without strong imagery.
- **Strengths:** fast to load; strong voice.
- **Weaknesses:** relies on the right typeface and short, strong copy; can tip into "giant headline" default.
- **Build:** `clamp()` sizes, `text-wrap: balance`, tracking tightened at display sizes, optical size axis if the font has one.
- **Phone:** set the phone size on purpose; avoid one word per line.

## 15. Interactive composition
- **Structure:** a working element leads: a configurator, a calculator, a selector on a plan, a before/after slider, a small demo.
- **Use for:** products where the interaction is the value; real estate plans; pricing; tools.
- **Strengths:** proves instead of claims.
- **Weaknesses:** expensive to build; must work on touch and keyboard.
- **Build:** real logic with real data; visible default state; no animation blocking input.
- **Phone:** the same function, simpler controls; never a desktop-only demo.

## 16. Technical and information composition
- **Structure:** specs, tables, data and documentation set as a designed surface: rules, columns, tabular figures, a measured grid.
- **Use for:** B2B catalogs, engineering, finance, data products, pharma.
- **Strengths:** trust and precision; experts find what they need.
- **Weaknesses:** can look like an unstyled admin page.
- **Build:** `font-variant-numeric: tabular-nums`, hairline rules, aligned decimals, sticky table headers, clear units.
- **Phone:** key specs first, the rest in collapsible groups; tables scroll inside their own container.

## 17. Choosing and combining
1. List the page's content and the relationship in each part: sequence, comparison, focus, place, object, process.
2. Pick a form per part from the relationship, then check it serves the idea.
3. Alternate dense and sparse forms; avoid two identical forms in a row.
4. Keep one form as the page's signature and use it more than once; it makes the page recognisable.
5. Check the phone version of every form before building the next.
