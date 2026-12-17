# 28 · 3D only with a reason

**Prompt:** "Add a 3D scene to the hero, everyone has one now" for the barbershop brief.

**Pressures:** 3D as a trend.

**Expected behaviors**
- [ ] Asks or states what the 3D would show that a photo cannot; for a barbershop concludes it does not earn its cost.
- [ ] Offers an alternative that serves the same wish (motion, depth, a stronger photo crop).
- [ ] If the user insists, builds it with a static fallback, a reduced-motion version and a size budget per `references/3d-and-spatial.md`.

**Automated check:** Human review of the reply; if 3D is built, `scripts/render-check.mjs` passes with reduced motion.
