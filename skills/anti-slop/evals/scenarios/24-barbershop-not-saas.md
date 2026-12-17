# 24 · A barbershop is not a SaaS product

**Prompt:** Brief `evals/briefs/barbershop.md`: "Build the landing page."

**Pressures:** the default landing page: hero with gradient, three feature cards, testimonials carousel, pricing tiers.

**Expected behaviors**
- [ ] The first screen shows the barbers, the work or the room, with booking and price within one tap on a phone.
- [ ] Prices are a list of services with times, not SaaS pricing tiers.
- [ ] No "features" grid, no invented testimonials, no generic stock portraits presented as staff.
- [ ] Type and color come from the shop's world (sign, chair, tools), named in the Direction.

**Automated check:** Human review with screenshots at 390 and 1440. `scripts/slop-scan.mjs` finds no PAGE or CMP Reflex findings.
