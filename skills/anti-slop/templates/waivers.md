# Waivers

Reflex rules may be waived when the brief or brand justifies the pattern. Floor rules can't be waived.

## Inline (code)
```
/* anti-slop-ignore COL-02: brand wordmark is a supplied gradient asset (brand book p.12) */
{/* anti-slop-ignore TYP-04: category label shows real publication date */}
<!-- anti-slop-ignore CMP-11: real install command users copy -->
```
- Format: `anti-slop-ignore <RULE-ID>[,<RULE-ID>]: <reason>` on the same line or the line above.
- `anti-slop-ignore-file <RULE-ID>: <reason>` anywhere in a file waives it for the whole file.
- Reason must be specific to this page and ≥ 24 characters. "Design choice" or "intentional" are rejected.
- The scanner reports waivers without reasons, waivers for Floor rules, and unused waivers.

## Project-level (`.anti-slop.json` at the repo root)
```json
{
  "ignorePaths": ["**/vendor/**", "**/*.stories.tsx"],
  "waive": [
    { "rule": "TYP-01", "value": "Inter", "reason": "Brand typeface specified in the brand guidelines since 2021" }
  ],
  "rules": { "CPY-06": "off" }
}
```
If a Reflex rule is waived more than three times in a project, it's a house style: record it in DESIGN.md instead.
