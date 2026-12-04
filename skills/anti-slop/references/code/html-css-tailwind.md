# HTML, CSS and Tailwind

> **TL;DR**
> - Native elements and browser features before JavaScript and custom widgets.
> - Check browser targets before a newer feature, and give it a fallback when targets need one.
> - Find the Tailwind major version before writing a single class. v3 and v4 syntax do not mix.
> - Platform details live in `references/modern-web-platform.md`; stack habits in `references/stack-specific-tells.md`.

## HTML
Semantic elements; native controls; labelled fields with fitting `type`, `autocomplete` and `inputmode`; native validation where it serves; `<dialog>`, `popover` and `<details>` when they match the job.

## CSS
Cascade layers and `:where()` to keep specificity low; logical properties where layout must mirror; container queries and `clamp()` where they replace brittle breakpoints; `:has()`, `text-wrap`, `oklch()` and `color-mix()` within browser support; transitions with a reduced-motion path; no JavaScript for what CSS or HTML already does.

## Tailwind
| | v3 | v4 |
|---|---|---|
| Entry | `@tailwind base; …` | `@import "tailwindcss";` |
| Theme | `tailwind.config.*` | `@theme` in CSS; a JS config only through `@config`, it is no longer detected on its own |
| Gradient | `bg-gradient-to-r` | `bg-linear-to-r` |
| Removed | — | `*-opacity-*`, `flex-shrink-*`, `flex-grow-*`, `overflow-ellipsis`, `decoration-slice`/`clone` |
| Browsers | older targets | Safari 16.4, Chrome 111, Firefox 128 and later |

Source: the official upgrade guide, checked 2026-12; recheck before migrating. Use theme tokens, not scattered arbitrary values. Do not add Tailwind to a project that styles with something else, and do not migrate majors without a plan.
