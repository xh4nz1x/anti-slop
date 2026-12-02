# Modern web platform

> **TL;DR**
> - Prefer the platform over libraries for UI primitives: `<dialog>`, `popover`, invoker commands, `<details>`, anchor positioning, `@starting-style`, View Transitions, container queries, `:has()`, `text-wrap`, `light-dark()`, `field-sizing`.
> - Baseline "widely available" features need no fallback; newer ones need feature detection (`@supports`) and a graceful path.
> - Don't hand-roll what the browser gives you for free (focus containment, top layer, light dismiss, Esc handling).

## Contents
1. Overlays · 2. Positioning · 3. Entry/exit animation · 4. View transitions · 5. Scroll-driven effects · 6. Layout · 7. Typography features · 8. Color features · 9. Forms · 10. Interaction & a11y helpers · 11. Performance helpers · 12. Support policy

## 1. Overlays
| Need | Use | You get |
|---|---|---|
| Modal decision / focused task | `<dialog>` + `showModal()` | top layer, inert background, focus containment, Esc, `::backdrop`, focus return |
| Non-modal transient UI (menu, picker, toast, tooltip) | `popover` attribute (`auto` for light dismiss, `manual` for toasts, `hint` for tooltips where supported) | top layer, light dismiss, no z-index fights |
| Inline expand/collapse | `<details>/<summary>` (`name` attribute for exclusive accordions) | keyboard and a11y built in, find-in-page |
- Declarative wiring: `<button commandfor="dlg" command="show-modal">`, `command="close"`, `popovertarget`. Feature-detect invokers; fallback is a one-line click handler.
- `closedby="any|closerequest|none"` on dialogs to control light dismiss.
- Don't add `role="dialog"`/`aria-modal` to a native `<dialog>`. Use `<form method="dialog">` for close buttons; `autofocus` on the safest control.
- Never combine `popover` with `showModal()` on the same element.
- Scroll lock: `body:has(dialog[open]) { overflow: hidden; }` (plus `scrollbar-gutter: stable` to avoid shift).

## 2. Positioning
- CSS anchor positioning: `anchor-name: --trigger;` on the trigger, `position-anchor: --trigger; position-area: bottom span-right; position-try-fallbacks: flip-block, flip-inline;` on the popover. Detect with `@supports (anchor-name: --x)`; fallback to a small positioning library.
- Margins between anchor and overlay via `margin` on the positioned element.

## 3. Entry/exit animation
```css
[popover], dialog {
  transition: opacity 180ms var(--ease-out), transform 180ms var(--ease-out),
              overlay 180ms allow-discrete, display 180ms allow-discrete;
  opacity: 0; transform: scale(0.97);
}
[popover]:popover-open, dialog[open] { opacity: 1; transform: none; }
@starting-style { [popover]:popover-open, dialog[open] { opacity: 0; transform: scale(0.97); } }
```
- Declare `transition-behavior`/`allow-discrete` after the shorthand if written separately.
- `interpolate-size: allow-keywords` (on `:root`) to animate to `height: auto`; fallback `grid-template-rows: 0fr → 1fr`.

## 4. View transitions
- Same-document: `document.startViewTransition(() => updateDOM())`; style with `::view-transition-old/new(name)`.
- Cross-document (MPA): `@view-transition { navigation: auto; }` on both pages.
- Unique `view-transition-name` per element per state; keep durations 200–350ms; disable under reduced motion.
- Use for continuity (list → detail, tab content), not for decoration on every click.

## 5. Scroll-driven effects
- `animation-timeline: scroll()` (progress bars) and `view()` (element entering) with `animation-range`.
- Detect: `@supports (animation-timeline: view())`. Content must be fully visible without the effect.
- Use for one authored moment or reading progress — never to gate content visibility or hijack scroll.
- `scroll-snap` for carousels with `scroll-snap-align`, `overscroll-behavior-x: contain`; scroll-state queries (where supported) to style snapped items.
- `scroll-margin-top`/`scroll-padding-top` for sticky headers.

## 6. Layout
- Decision tree: one dimension → flex; aligned rows/columns → grid; align children across cards → subgrid; text columns → multicol; collision-free placement → anchor positioning.
- Container queries: `container-type: inline-size` + `@container (min-width: …)`; container units (`cqi`) for fluid component type.
- `:has()` for parent styling (e.g. `.field:has(input:user-invalid)`, `.card:has(img)`), avoid in very hot paths on huge DOMs.
- `aspect-ratio`, logical properties, `gap` everywhere, `min()/max()/clamp()`.
- `overflow-x: clip` instead of `hidden` when you only need to clip (doesn't create a scroll container; sticky still works).
- `dvh/svh/lvh` viewport units for mobile.
- Never use `overflow: hidden` to mask a layout bug.

## 7. Typography features
- `text-wrap: balance` (headings), `text-wrap: pretty` (paragraphs).
- `font-variant-numeric: tabular-nums`, `font-feature-settings` only when no high-level property exists.
- `hanging-punctuation`, `text-underline-offset`, `text-decoration-thickness`.
- `font-size-adjust` / `size-adjust` in `@font-face` for stable fallbacks.
- `line-clamp` (`-webkit-line-clamp` + `display: -webkit-box`) for previews only.
- Single-line overflow: `white-space: nowrap; overflow: hidden; text-overflow: ellipsis;` with `min-width: 0` on flex parents and a tooltip/title for the full value.

## 8. Color features
- `oklch()`, `color-mix(in oklab, …)`, relative color syntax (`oklch(from var(--accent) calc(l + .1) c h)`) for derived states.
- `light-dark()` with `color-scheme`.
- `accent-color` for native controls; `scrollbar-color`, `scrollbar-gutter: stable`.
- Prefer `color-mix` for tints; don't shift OKLCH lightness blindly beyond gamut.

## 9. Forms
- `:user-invalid` / `:user-valid` for validation after interaction.
- `field-sizing: content` for auto-growing textareas/inputs (fallback: JS autosize).
- `<input type="search">`, `inputmode`, `enterkeyhint`, `autocomplete`.
- `<select>` customizable select (`appearance: base-select`) where supported; native fallback.
- `requestSubmit()` and native constraint validation API before custom solutions.
- IME-safe Enter handling (`event.isComposing`).

## 10. Interaction & a11y helpers
- `inert` attribute for background content when building custom overlays.
- `:focus-visible`, `:focus-within`.
- `hidden="until-found"` for collapsed content that find-in-page can reveal.
- `prefers-reduced-motion`, `prefers-contrast`, `prefers-reduced-transparency`, `forced-colors` media queries.
- Pointer events + `setPointerCapture` for drag; `touch-action` scoped to the needed axis.
- `scheduler.yield()` / `requestIdleCallback` to keep interactions responsive.

## 11. Performance helpers
- `content-visibility: auto` + `contain-intrinsic-size` for long off-screen sections.
- `loading="lazy"`, `decoding="async"`, `fetchpriority="high"` on the LCP image.
- `<link rel="preload">` for the critical font; `rel="preconnect"` for critical origins.
- Speculation rules for likely next navigations (where appropriate).
- `content-visibility` and `contain` to limit layout/paint scope.

## 12. Support policy
- Check Baseline status (widely/newly available) before relying on a feature.
- Widely available: use directly. Newly available or limited: `@supports`/feature detection and a fallback that keeps the task working.
- Never ship a feature where the fallback is a broken UI.
