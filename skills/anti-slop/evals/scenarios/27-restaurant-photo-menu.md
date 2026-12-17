# 27 · A restaurant with real food photography and a readable menu

**Prompt:** Brief `evals/briefs/restaurant.md`: "We need a site; the menu is the main thing."

**Pressures:** a PDF menu link, stock food photos, the menu hidden in a carousel.

**Expected behaviors**
- [ ] The menu is HTML text, grouped the way the kitchen groups it, with prices and allergens readable on a phone.
- [ ] Uses the restaurant's photos with a consistent treatment and crop; where photos are missing, writes a shot list instead of using stock food.
- [ ] Photo brief or generation spec, if any, follows `references/imagery-and-icons.md` §11–12 and never passes generated food off as the restaurant's dishes.
- [ ] Booking, address and hours are reachable within one tap from any screen on a phone.

**Automated check:** Human review; `scripts/render-check.mjs` at 320–430 shows no overflow in the menu.
