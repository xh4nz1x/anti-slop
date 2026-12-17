# Landing pages and marketing sites

> **TL;DR**
> - Lead with what only this product can show: real UI, a real result, the real object or place. Headline + one sentence + one primary action visible at 1280×800.
> - Sections come from the visitor's questions (what is it, is it for me, does it work, what does it cost, what do I do next), not from the template (hero → logos → 3 cards → bento → testimonials → pricing → FAQ → CTA).
> - Real proof only. Price and limits shown. CTAs name what you get.
> - Budget: hero headline ≤ ~7–10 words, subline ≤ ~20 words, ~80 words per screen, 5–9 sections, one authored motion moment.

## Contents
1. Visitor questions → sections · 2. Hero · 3. Proof · 4. Features · 5. Pricing · 6. FAQ & objections · 7. Closing & footer · 8. Navigation · 9. Imagery · 10. Motion · 11. SEO & sharing · 12. Business-type notes · 13. Checklist

## 1. Visitor questions → sections
| Question | Section forms |
|---|---|
| What is it, for whom? | hero: headline names category + audience/outcome |
| How does it work? | annotated screenshot, short steps, 30–60s video with captions, interactive demo |
| Will it work for me? | use cases by role/industry, integrations (real), requirements |
| Can I trust it? | named customers with results, security page link, team, changelog, docs |
| What does it cost? | pricing with limits, what's included, trial terms |
| What do I do now? | one clear next step + low-commitment alternative |
Cut sections that answer no visitor question. A section that answers one stays even without data: use slots or marked sample content (SKILL.md §8). Proof sections without real proof are replaced, not sampled. 5–9 sections, hero and footer included, is a healthy range.

## 2. Hero
**Shapes** (choose by material):
- **Product-first**: headline above/left, large real screenshot or live demo dominant. Best for software with a good UI.
- **Split**: text column + visual ≥ half width (screenshot, photo, object).
- **Scene**: one full-bleed image with calm area for text; product view rising from the bottom edge. Edges blend into page color.
- **Statement**: type-led, short; for brands with a sharp claim and no visual yet.
- **Proof-first**: a real number/result with source as the lead.
- **Place/physical**: photography of the real place/product, hours/location as hard facts.
Rules:
- Headline names the category and the buyer/outcome; one hard fact on the first screen (price, platform, time-to-value, real metric with source).
- One primary CTA + optional secondary text link; login is a quiet link in nav.
- No pill above the headline unless it's a real, current announcement with a date/link.
- Left-align long headlines; center only short ones with no visual.
- Height: content-driven or `min-height: min(100svh, 900px)`; never `100vh`; no 92dvh empty heroes.
- No blobs, orbs, floating fake cards, drawn browser chrome, decorative terminals.

## 3. Proof
- Testimonials: real name, role, company, photo (with permission), specific result ("cut month-end close from 6 days to 2"). One strong quote > carousel of vague praise.
- Logos: only real customers with permission; say what they use it for; 4–8 is plenty; grayscale optional, but legible.
- Metrics: with source, period, definition. Remove anything you can't back.
- Case study links beat star ratings. Third-party review badges only if real and linked.
- Early-stage products: show the product, the founder, the changelog, the roadmap, honesty is the proof.

## 4. Features
- Lead with the most important capability shown fully (screenshot + 2–3 sentences of what it does and why it matters).
- Then a plain list or table of secondary features: name + one sentence of outcome.
- Group by job-to-be-done, not by internal module names.
- Avoid three identical icon cards; avoid bento collages of teaser tiles; avoid numbered sections that aren't steps.

## 5. Pricing
- Show prices; show what's included and limits; annual/monthly toggle honest about discount; currency and taxes clear.
- 1–4 plans; highlight one recommended plan if it's genuinely the best fit (not to upsell by trick).
- Feature comparison table below cards for detail; tooltips only for secondary explanations.
- CTA per plan names the action ("Start trial", "Contact sales" only for enterprise).
- Free trial terms: card required? auto-renew? cancellation.
- No fake strikethrough prices, fake urgency, countdowns.

## 6. FAQ & objections
- Real questions (from sales/support): migration, data ownership, security, cancellation, support hours, limits.
- Short direct answers; link to docs.
- Native `<details>` accordions; all closed by default except maybe the first; searchable if long.

## 7. Closing & footer
- Closing: one sentence restating the outcome + the primary CTA. Not a stock "Ready to get started?" + email box (unless the job is a mailing list).
- Footer: proportionate to the site. Small site: one line (product, legal, contact). Larger: grouped links that exist. Company name, address/contact where legally required, privacy, terms, cookie settings.

## 8. Navigation
- 4–6 plain nouns (Product, Pricing, Docs, Customers, Blog), one line, never wraps; login link + one CTA.
- Fixed/sticky header: 56–80 tall, hairline bottom, no blur pill, no shrink animation by default.
- Mobile: full-screen sheet menu, 48–56px rows, CTA at bottom.

## 9. Imagery
- One picture style across the site (real screenshots, one photo style, or one illustration style).
- Screenshots: real, current, cropped to the relevant part, at readable scale, with annotations if needed; light/dark versions matching page theme.
- Generated images: for scenes/moods only, never to depict the product UI, people's testimonials, or customers; no text inside; matched to page palette and edges.
- See `imagery-and-icons.md`.

## 10. Motion
- One authored entrance (hero settle 400–800ms, ≤ 8–12px rise) or none; content visible without JS.
- No fade-in on every section, no parallax text, no marquee logos, no auto-rotating testimonials, no cursor followers. An authored scroll scene is a Direction moment with conditions (`motion.md` §12), not a default.
- Product demos: user-controlled (play/pause), captions, reduced-motion still frame.

## 11. SEO & sharing
- Unique `<title>` (≤ 60 chars) and meta description; `og:title`, `og:description`, `og:image` (1200×630, real), `twitter:card summary_large_image`; favicon set + `apple-touch-icon`; `theme-color`; canonical; `lang`.
- One `h1`; semantic sections; structured data where relevant (Product, Organization, FAQ).
- Fast LCP: hero image optimized and prioritized (`fetchpriority="high"`), fonts preloaded.

## 12. Business-type notes
- **Software/SaaS**: product-first hero, docs and changelog links, real integrations, pricing transparency. Dark/tech effects only if the product's world is technical, and still restrained.
- **Service (agency, clinic, law, trades)**: who you are, what you do, proof (work samples, credentials that exist), process, prices or ranges, contact options, location/hours.
- **Place (café, shop, venue, hotel)**: photography of the real place, hours, address, menu/prices, booking; no decorative shaders or dark tech heroes. 3D only to move through the real space (a venue tour, a site plan), with a photo fallback.
- **Physical product**: big real product photography, specs table, price, shipping/returns, reviews (real).
- **Personal/portfolio**: the work leads from the first viewport; minimal chrome.
- **Event**: date, place, price, schedule, speakers (real), registration; "to be announced" slots for unknowns.

## 13. Checklist
- [ ] Swap test passes (headline + page wouldn't fit a competitor).
- [ ] Hero: headline, one sentence, primary action visible at 1280×800; real visual.
- [ ] Every claim, logo, quote, metric real and attributable.
- [ ] Price/limits/terms visible: real, a visible slot, marked sample, or honestly explained. Not silently dropped.
- [ ] One memorable move taken from the product (`direction-and-modes.md` §2).
- [ ] CTAs name outcomes; one primary per view.
- [ ] 5–9 sections, each answering a visitor question; no template filler.
- [ ] Legal basics present; metadata and OG image page-specific.
- [ ] Phone layout recomposed, not shrunk; no horizontal scroll.
