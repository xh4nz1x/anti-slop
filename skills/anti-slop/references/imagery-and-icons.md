# Imagery and icons

> **TL;DR**
> - One icon set, one size grid, one stroke; icons carry meaning or go. Emoji are never icons.
> - One picture style for the whole product. Show the product, the outcome, or the real world it lives in, not blobs, orbs, robots, brains, floating cubes.
> - Real screenshots over mockups; no drawn browser/OS chrome; no fake UI with features that don't exist.
> - Generated images: scenes only, no text inside, palette and edges matched to the page; ask before spending money on generation.
> - License and credit every asset; real customer logos only with permission.

## Contents
1. Icons · 2. Picture strategy · 3. Screenshots & product visuals · 4. Photography · 5. Illustration · 6. Generated images · 7. Logos & marks · 8. Alt text · 9. Checklist · 10. Asset direction · 11. Photo work · 12. Generation spec · 13. Authored SVG · 14. Provenance

## 1. Icons
- One set (Lucide, Phosphor, Heroicons, Material Symbols, SF Symbols…). Keep the project's existing set; don't switch for taste.
- Sizes: 16 (dense), 20 (default), 24 (nav/touch). Stroke 1.5–2 consistent. Optical alignment with text (often 1px nudge, or `vertical-align: -0.125em`).
- Color: inherit `currentColor` (secondary/muted text), accent only for active/selected state.
- No containers by default (no tinted rounded squares). A container only when the icon is itself an object (app icon, file type).
- Meaning test: would the item be harder to recognize without the icon? If not, remove it.
- Ambiguous icons need labels. Icon-only buttons need `aria-label` + tooltip.
- Same concept = same icon everywhere; different concepts never share an icon.
- Sparkles are not a universal "AI" icon; prefer a functional icon or a word.
- Real brand icons (integrations) use the official marks, correctly colored, never redrawn.

## 2. Picture strategy
Decide once per product: **real screenshots**, **one photo style**, **one illustration style**, or **type-only**. Mixed 3D hero + flat cartoon people + stock photo is the loudest inconsistency.
Dashboards rarely need imagery; their moments come from real data. Empty states, onboarding and marketing are where pictures live.

## 3. Screenshots & product visuals
- Real, current, with realistic sample data (consistent names, plausible numbers, no lorem ipsum).
- Crop to the relevant region; show at a readable scale (zoom into details instead of shrinking the whole app).
- Match theme to the page (light page → light screenshot), or frame deliberately.
- Annotations: short labels with leader lines, not floating cards with fake metrics.
- No hand-drawn browser bars or traffic-light dots; if a frame is needed, a simple 1px border and radius.
- Interactive demos beat static images when the interaction is the value.
- Retina assets (2×), compressed (AVIF/WebP), with dimensions.

## 4. Photography
- Real people/places/products of the business, with permission. Stock only when clearly illustrative and consistent in style.
- One grading (color temperature, contrast) across photos.
- Text over photos only on calm areas with sufficient contrast (or a solid band), not with heavy gradient scrims everywhere.
- No captions on every image by default; credits in one place when required.

## 5. Illustration
- One style, one stroke weight, one palette derived from the product's tokens.
- Illustrations explain (concept, process) or set a mood in one or two moments, not filler for every section.
- No agent-drawn SVG scenes of people/devices; crisp diagrams are fine.
- Spot illustrations in empty states: small, quiet, consistent.

## 6. Generated images
Use only for scenes, textures of the product's world, or conceptual moments, never to depict the actual product UI, real people's endorsements, customers, the team, or locations as fact.
Prompt recipe:
1. Subject in one plain sentence (the real-world thing from the World line).
2. Setting and time of day.
3. Light and palette matched to the page background (name the hex/OKLCH or describe it).
4. One style (cinematic photo of one object, soft stylized 3D, painted background art, engraving on tinted paper, macro photography…).
5. Composition with empty calm space on one side for text.
6. Exclusions: no text, letters, logos, UI, watermarks, hands, faces (unless needed).
7. Aspect ratio and ~2× display size.
Avoid: purple/blue glossy abstractions, "neural network" brains, robots, holograms, busy collages, grain prompts (models bake in artifacts).
Process: image generation costs money, show prompt, model and size, and ask before running. Iterate on the prompt rather than rerolling blindly. Blend image edges into the page color with a mask or gradient in the page color. If no generator is available, leave a sized slot and put the prompt in the report, not on the page.

## 7. Logos & marks
- Never redraw a real company's logo; use official assets with permission.
- A product without a logo: a clean wordmark in the chosen typeface beats a gradient tile with a sparkle or a primitive-shape mascot.
- Favicon and app icons: simple, legible at 16px, both themes.

## 8. Alt text
- Content images: describe what matters in context ("Invoice list filtered to overdue, 3 items").
- Decorative: `alt=""`.
- Screenshots in marketing: describe the shown capability, not "screenshot".
- Charts: summary of the insight + data table link.

## 9. Checklist
- [ ] One icon set, sizes and stroke consistent; no emoji icons; no tinted icon tiles.
- [ ] One picture style; no blobs/orbs/robots/brains/cubes.
- [ ] Screenshots real and readable; no fake chrome or fake features.
- [ ] Generated images: no text, matched palette/edges, not used as factual depiction.
- [ ] All assets licensed/credited; logos only with permission.
- [ ] Alt text meaningful or empty for decoration.

## 10. Asset direction
Write it before collecting or making any image. One block per picture role:
```
Role:        hero object | place | people | process | catalog item | texture | diagram
Source:      client material | new shoot | licensed stock | generated | rendered | drawn
Style:       light, palette, depth of field, angle, background, grading (one for the whole site)
Crop rules:  desktop ratio, phone ratio, where the subject sits, safe area for text
Placement:   which screen, size on screen at 1440 and 390, what overlaps it
Count:       how many are needed; what happens if fewer exist
```
Priority of sources: the client's own material, a commissioned shoot, licensed stock that fits the style, generation for non-factual scenes, a drawn diagram. Absent material becomes a sized slot or marked sample (SKILL.md §8), never a random picture.

## 11. Photo work
- **Selection:** pick for subject and light first, resolution second. Reject images whose grading can't be matched.
- **Crop:** art-direct per breakpoint with `<picture>`; set `object-position` on the subject; check the crop at 390 and 1440.
- **Composition:** leave a calm area where text sits; horizon and subject on thirds or deliberately centred; consistent camera height across a set.
- **Grading:** one temperature and contrast for the set; adjust outliers or drop them.
- **Optimisation:** AVIF/WebP with JPEG fallback, `srcset` up to 2× the displayed width, `width`/`height` set, `fetchpriority="high"` for the LCP image, `loading="lazy"` below the fold.

## 12. Generation spec
Generate only when a real photo is impossible or the scene is not a factual claim, and only after writing the spec. Ask before spending money.
```
Purpose:     what the image must do on this screen
Subject:     the object or scene in one plain sentence
Setting:     place, time of day, season
Light:       direction, softness, temperature
Palette:     hex/OKLCH from the page tokens; background colour to blend into
Style:       one: product photo, macro, architectural photo, matte render, painted, line engraving
Composition: subject position, empty area for text (side and size), camera angle and lens feel
Ratio/size:  per breakpoint, about 2× display size
Exclude:     text, letters, logos, UI, watermarks, extra hands and faces, brand marks of others
Use:         decorative or illustrative; never as the client's real product, staff, customers or premises
```
Generate 2–4 candidates, check them at display size on the actual page, fix the prompt rather than rerolling. Label generated images in the asset list.

## 13. Authored SVG
Allowed and encouraged when it carries meaning: diagrams, maps, technical drawings, pictograms for product concepts, patterns derived from the identity, line illustrations in one consistent style.
- Not as filler for empty space, and not people or devices drawn from primitives (IMG-15).
- One stroke weight and palette from tokens; `viewBox` set; text as real text where possible; `aria-hidden` for decoration, a title and description for meaningful figures.
- Check at full size and at 390 px.

## 14. Provenance
- Keep an asset list: file, source, licence or permission, author, generated or not.
- Images found on reference sites are for analysis only; never ship them, their logos or their illustrations in a client project.
- Download assets from the original licensed source; don't hotlink.
