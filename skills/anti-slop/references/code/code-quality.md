# Code quality

> **TL;DR**
> - Judge code against what it must do and the versions it runs on. Correct, clear existing code can stay.
> - Order of concern: wrong behaviour, safety, data loss, failures and leaks, then structure, then style.
> - Use the project's own tools. Add one only when a named gap needs it.
> - Report "no finding", "not checked" and "check failed" as three different results.

## What to look for
| Area | Questions |
|---|---|
| Correctness | Edge values, empty input, errors, concurrency, time zones, off-by-one |
| Boundaries | Is outside data validated where it enters? Secrets, injection, path traversal, deserialization |
| Failure | Swallowed errors, missing timeouts and cancellation, partial writes |
| Resources | Files, sockets, listeners, timers and subscriptions released |
| Duplication | The same rule implemented twice, or a helper the project already has |
| Abstraction | Layers with one caller, options nobody sets, indirection without a reason |
| Size | Functions and files a reader cannot hold in mind; split along real seams |
| Dead weight | Unused dependencies, exports, flags and code |
| Comments and docs | Comments that restate code; a README whose commands or features do not match the code |

## Checks by technology
| Technology | Prefer what exists; otherwise consider |
|---|---|
| JavaScript, TypeScript | ESLint or Biome, `tsc --noEmit`, the test runner |
| Python | Ruff check and format, Pyright or mypy (one, not both), pytest |
| HTML | html-validate or equivalent, accessibility checks |
| CSS | Stylelint where configured, `scripts/render-check.mjs` |
| Tailwind | installed major version, class and config validity, a real render |
| Web UI | Playwright, axe-core when present, console errors, widths and themes |

`scripts/code-scan.mjs` covers a short list of patterns without parsing. It replaces none of the above. UI source is also covered by `scripts/slop-scan.mjs`; do not report one problem twice.

## When not to change
Compatibility with a promised target, a public contract others depend on, generated or vendored code, or a change that only swaps one readable style for another.
