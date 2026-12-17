# Motion

> **TL;DR**
> - Decide *whether* before *how*: actions used 100+ times a day get no animation; motion needs a purpose (feedback, orientation, state change, continuity, explanation).
> - Ease-out for enter/exit (`cubic-bezier(0.23, 1, 0.32, 1)`), ease-in-out for on-screen movement, never `ease-in` for UI, no bounce by reflex.
> - UI under 300ms (press 100–160, tooltip 125–200, dropdown 150–250, dialog/drawer 200–400). Exits faster than entrances.
> - Animate `transform` and `opacity`; name properties; no `transition: all`; never animate layout properties.
> - Reduced motion = fewer, gentler animations (keep opacity/color), not a global 0.01ms kill. Nothing loops without a reason; anything moving > 5s gets a pause.

## Contents
1. Should it animate? · 2. Easing · 3. Duration · 4. Entrances & exits · 5. Hover & press · 6. Overlays · 7. Choreography & stagger · 8. Springs · 9. Performance · 10. Reduced motion & safety · 11. Modern CSS tools · 12. Banned by default · 13. Review format · 14. Checklist

## 1. Should it animate?
| Frequency | Rule |
|---|---|
| 100+/day (shortcuts, command palette, list navigation, typing) | no animation |
| tens/day (hover, tabs, toggles) | minimal, ≤ 150ms, or none |
| occasional (dialogs, drawers, toasts, menus) | standard |
| rare / first-time (onboarding, success milestones, hero entrance) | room for an authored moment |
Valid purposes: feedback (it worked), spatial continuity (where did it come from/go), state indication, preventing jarring changes, explanation. "It looks cool" + frequent = no. Keyboard-initiated actions: no animation. Data the user reads never moves for style.

## 2. Easing
```css
--ease-out: cubic-bezier(0.23, 1, 0.32, 1);     /* strong ease-out: enter, exit, most UI */
--ease-in-out: cubic-bezier(0.77, 0, 0.175, 1); /* elements moving across the screen, morphs */
--ease-drawer: cubic-bezier(0.32, 0.72, 0, 1);  /* sheets and drawers (iOS-like) */
```
- Hover/color changes: `ease` or ease-out. Constant motion (progress, marquee if justified): linear.
- Never `ease-in` for UI (feels sluggish at the start). No overshoot/back curves on UI.
- Use one easing family across the product; consistency is part of the identity.

## 3. Duration
| Interaction | Duration |
|---|---|
| Press feedback, toggle | 100–160ms |
| Hover color/border | 120–180ms |
| Tooltip, small popover | 125–200ms |
| Dropdown, menu, select | 150–250ms |
| Tabs indicator, accordion | 200–250ms |
| Dialog, drawer, sheet | 200–400ms (≤ 500) |
| Page transition | 200–350ms |
| Authored entrance (once) | 400–800ms |
Exit ≈ 60–75% of enter. Larger distance → slightly longer; small elements → shorter. Asymmetric timing: slow where the user decides (hold-to-confirm), fast where the system responds.

## 4. Entrances & exits
- Never from `scale(0)`; start from `scale(0.95–0.98)` + `opacity: 0`, or translate 4–12px.
- Origin: popovers/menus scale from their trigger (`transform-origin` at the anchor); dialogs from center.
- Hero entrance: one settle (rise 8–12px, 400–800ms), lines/elements 60–100ms apart, total ≤ ~1s; content visible without JS (`@starting-style` or progressive enhancement).
- No reveal-on-scroll for every section. If one scroll moment exists, it's the "moment" from the Direction.
- Image reveal: `clip-path: inset(0 0 100% 0)` → `inset(0)` is cheaper and crisper than height animation.

## 5. Hover & press
- Gate hover under `@media (hover: hover) and (pointer: fine)`.
- One hover signal per element: background step, border darken, 1–2px lift with soft shadow for linked cards, photo zoom 1.02–1.03 inside its frame (600ms in / 400ms out). No tilt, glow, shine sweep, magnetic pull, cursor followers.
- Press: `scale(0.97)` (range 0.95–0.98) or 1px down, 100–160ms ease-out.
- Link or button arrow: fine as that element's hover signal. Shift it 2–4px, never loop it:
```css
.arrow { display: inline-block; }
@media (prefers-reduced-motion: no-preference) {
  .arrow { transition: transform 180ms var(--ease-out); }
  a:is(:hover, :focus-visible) .arrow { transform: translateX(3px); }
}
```
- Focus ring appears instantly: never transitioned.

## 6. Overlays
- Dropdown: 150–200ms ease-out from trigger origin, `scale(0.97)`+fade; close 100–150ms.
- Tooltip: delay first (~500–700ms hover), then instant for neighbors (`transition-duration: 0`).
- Dialog: 200–300ms, `scale(0.96)`+fade, backdrop fade; exit faster.
- Drawer/sheet: translate from edge with `--ease-drawer`, 300–500ms; follow the finger when dragged.
- Toast: slide/fade 200–400ms; stack with transitions (interruptible), not keyframes.

## 7. Choreography & stagger
- Roles: **lead** (moves first and furthest), **support** (smaller motion), **decoration** (fade only), **static** (doesn't move). Most elements should be static.
- Product UI stagger: 30–80ms steps, ≤ 6 items, total ≤ ~300ms; only the first few items stagger; never block interaction.
- Marketing: 60–150ms steps on 500–800ms entrances.
- Exits: simultaneous and shorter.
- Uniform long staggers (150ms × 12) and blocking staggers are slop.

## 8. Springs
- Use for gestures, drag release with velocity, and interruptible physical motion.
- Default critically damped (no bounce). Apple-like: `{ type: "spring", duration: 0.5, bounce: 0.2 }` only for playful/drag contexts; bounce 0.1–0.3 max.
- Springs animate from current velocity: that's their advantage; don't use them for simple fades.

## 9. Performance
| Cost tier | Properties |
|---|---|
| Composite (cheap) | `transform`, `opacity` (and usually `filter`, `clip-path`) |
| Paint | `box-shadow`, `border-radius`, `color`, `background` |
| Layout (avoid) | `width`, `height`, `top`, `left`, `margin`, `padding`, `font-size` |
- Swaps: size → `scale()`; position → `translate()`; show/hide → `opacity` (+ `display` with `allow-discrete`); shadow → animate opacity of a pseudo-element with the shadow.
- Height to auto: `grid-template-rows: 0fr → 1fr`, or `interpolate-size: allow-keywords` where supported.
- Budget: 16.7ms per frame at 60Hz, 8.3ms at 120Hz. Blur ≤ 20px (2–5px usually enough); avoid animating `backdrop-filter`.
- `will-change` only during a known animation, removed after; never blanket.
- Prefer CSS transitions/WAAPI (can run off the main thread) over rAF loops; in React, write styles to refs for per-frame updates, not state; don't drive child transforms through an inherited CSS variable on a parent.
- Transitions are interruptible; keyframes restart, use transitions for rapidly re-triggered UI.

## 10. Reduced motion & safety
```css
@media (prefers-reduced-motion: no-preference) {
  .sheet { transition: transform 360ms var(--ease-drawer), opacity 200ms var(--ease-out); }
}
@media (prefers-reduced-motion: reduce) {
  .sheet { transition: opacity 150ms linear; }   /* crossfade instead of slide */
}
```
- Keep opacity/color feedback; remove movement, parallax, zoom, auto-play. Loops show their final frame.
- Don't use a global `*{animation-duration:0.01ms !important}`, it breaks final states and JS that waits for `transitionend`.
- Anything moving > 5s: pause/stop control. Never more than 3 flashes per second. Avoid large-area slow oscillation.
- Also honor `prefers-reduced-transparency` (solid surfaces) and `prefers-contrast: more`.
- Video: autoplay only muted, with controls, and not when reduced motion is on.

## 11. Modern CSS tools
- `@starting-style` for entry transitions without JS mount hacks; `transition-behavior: allow-discrete` to animate `display`/`overlay` for dialogs and popovers.
- View Transitions (`document.startViewTransition`, cross-document `@view-transition`) for continuity between states/pages; unique `view-transition-name`s; short (200–350ms).
- Scroll-driven animations (`animation-timeline: view()/scroll()`) for progress indicators or one authored moment; feature-detect; never for essential content visibility.
- Linear() easing for spring-like curves in CSS when needed.

## 12. Off by default, and when they are right
These are off by default because they are the usual way motion becomes noise. Each can be right when the Direction names it as a moment and the conditions hold.

| Pattern | Why it is off by default | When it is right | How to do it well |
|---|---|---|---|
| Looping pulse, glow, shimmer, floating | motion without change pulls attention from content, drains battery | live data or recording state; an ambient scene the user can pause | one element, slow, stops under reduced motion, pause control past 5 s |
| Marquee, auto-advancing carousel | moves content away while it's being read | a decorative strip that carries no information | pausable, pauses on hover and focus, static under reduced motion |
| Parallax | strains reading; nausea for some users | depth between image layers on a showcase screen | move images, never text; ≤ 10–20% speed difference; off under reduced motion |
| Pinned scroll scenes, smooth-scroll libraries | take control of scroll speed, break find-in-page and keyboard | storytelling and showcase pages with an authored sequence (`visual-storytelling.md`) | native scroll drives the scene; skip link; ≤ 1–2 pinned sequences per page; static stacked version under reduced motion and on low-power devices |
| Card tilt, 3D hover, magnetic buttons, cursor trails | gimmicks that repeat everywhere | one object the visitor inspects (a product, a physical card) | only on that object, pointer-fine devices, subtle angles (≤ 6°) |
| Typing headlines, text scramble | delay reading | none on content; a short brand moment on an Experience page | final text present in the DOM from the start |
| Counters | usually animate invented numbers | a real, sourced number counted once | short, once, static under reduced motion |
| Hue cycling, confetti | noise | a real celebration (first order, finished onboarding) | once, short |
| `transition: all`, layout properties, `scale(0)` | performance and jank | never | transform/opacity, start at 0.9–0.95 |

### Scroll-linked scenes
For a scene change driven by scroll: prefer CSS `animation-timeline: view()` or a small library over hijacking the wheel; keep text static and readable at every point; make each state of the scene meaningful as a still; test with keyboard (Page Down, Space) and find-in-page; measure frame time on a phone.

## 13. Review format
Report motion fixes as a table:
| Before | After | Why |
|---|---|---|
| `transition: all 300ms` | `transition: transform 200ms var(--ease-out), opacity 200ms var(--ease-out)` | named compositor properties, faster |
| dropdown `ease-in` 300ms | `ease-out` 180ms from trigger origin | responsive feel, spatial origin |
| no `:active` state | `scale(0.97)` 120ms | tactile feedback |
| command palette slides in | no animation | used 100+ times a day |
End with **Approve** or **Block** and list rejected animation ideas with the reason (purpose/frequency gate).

## 14. Checklist
- [ ] Every animation passes the frequency + purpose gate.
- [ ] Easing/duration from tokens; exits faster; no ease-in, no reflex bounce.
- [ ] Only compositor-friendly properties; named transitions.
- [ ] Reduced-motion path designed; pause for long motion; no flashing.
- [ ] Content visible without JS; nothing blocks interaction.
- [ ] Tested at 0.25× speed (DevTools animations panel) for glitches and on a real/slow device.
