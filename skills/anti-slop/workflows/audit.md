# Workflow: audit (no edits)

Use when asked to review, critique, audit or "check for slop". Do not modify files unless the user asks.

## Steps
1. **Scope**: which surfaces, routes, components; which mode applies to each; which platforms.
2. **Context**: DESIGN.md/PRODUCT.md/tokens; what's intended vs. accidental.
3. **Look first**: render the UI (desktop + phone at minimum; Deep: all widths and both themes). Perform the main task. Write first impressions before reading any scanner output.
4. **Score**: Audit score /20; Heuristic score /40 (Standard/Deep); cognitive-load check; personas (2–3) for Deep (`critique-heuristics.md`).
5. **Scan**: `node <skill>/scripts/slop-scan.mjs <paths> --json` (and `render-check.mjs` in Deep). Merge with your observations; investigate disagreements.
6. **Catalog pass**: walk the relevant categories of `slop-catalog.md` for the surface mode; record evidence for each hit (location, viewport, state).
7. **Consistency pass**: inventory radii, shadows, spacing, sizes, colors (`--inventory`); list off-scale values.
8. **States & edge cases**: check which states exist; try worst-case data where possible.
9. **Prioritize**: P0–P3; group repeated issues; note justified patterns to keep.
10. **Report**: using `templates/audit-report.md`.

## Finding format
```
[P1] CMP-01 Three equal icon cards carry the whole features section
Where: / (home), section 3, all widths
Evidence: 3 × (icon in tinted square + title + 2 lines); same pattern repeats in /pricing
Impact: features read as interchangeable; the core capability (bank sync) is invisible
Fix: lead with an annotated screenshot of bank sync; list the other two as plain rows
Verify: section passes the remove test; screenshot at 1440 and 390
Confidence: confirmed
```
Confidence: confirmed (seen rendered, with the screenshot) · likely (from code) · subjective (taste). Reading CSS does not show what the page looks like.
Never conclude "this was made by AI". Say "generic/template pattern".

## Exit criteria
Verdict + scores + prioritized findings with evidence + what to preserve + fix order + what wasn't verified.
