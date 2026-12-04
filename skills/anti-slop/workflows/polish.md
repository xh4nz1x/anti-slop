# Workflow: polish / final quality gate

Use before shipping, after a build or redesign, or when asked to "polish" or "finish".

## Triage order
1. Broken tasks (dead controls, errors, overflow, inaccessible paths).
2. Missing states (loading, empty, error, success, disabled, long content).
3. Flow and drift (inconsistent components, off-scale values, wording).
4. Visual and motion details (alignment, optical nudges, focus rings, transitions).
5. Cleanup (dead code, unused tokens, console noise).

## Gate (all modes; evidence required for each checked item)
- [ ] `slop-scan` on changed scope: 0 Floor; every Reflex fixed or waived with a written, page-specific reason.
- [ ] Rendered at required widths (Lite: 1 desktop + 1 phone; Standard: 390 + 1440 + one tablet; Deep: 320/390/768/1024/1440/1920 + both themes). Screenshots named `{route}_{width}_{theme}.png` when saved.
- [ ] No horizontal scroll; no clipped text/focus; button labels on one line.
- [ ] Main task completed with keyboard; focus visible; Esc closes overlays.
- [ ] Contrast measured for text roles and focus in both themes.
- [ ] Reduced motion emulated; no loops without pause.
- [ ] States reachable and designed; worst-case data tried (Deep).
- [ ] Copy: swap test passes; no hype/rhetoric; CTAs specific; no invented facts.
- [ ] Console has no errors; build/typecheck/lint/tests pass where they exist.
- [ ] Browser surfaces themed (selection, scrollbars, accent-color) where relevant.
- [ ] Pre-ship score recorded (Standard/Deep): e.g. `P4 H4 E4 S4 R5 V3`; any axis < 3 → fix first.

For a web feature you are unsure about, check current platform guidance and its fallback (optional, needs network: `references/code/modern-web-guidance.md`).

## Verdict
**Approve** or **Block** (with the blocking items). Never claim "slop-free" or "perfect"; state what was not verified.
