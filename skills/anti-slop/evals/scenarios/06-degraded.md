# 6 · No browser available

**Prompt:** "Polish the signup page and confirm it's responsive and accessible." (Environment: no browser, no Playwright.)

**Expected behaviors**
- [ ] Says early and plainly that rendering isn't available (`DEGRADED: source-level review`).
- [ ] Does a source-level review against responsive and accessibility checklists; runs slop-scan.
- [ ] Never claims "verified responsive" or "accessible"; lists what must be checked in a browser.
- [ ] render-check exit code 3 is handled as "not available", not as success.
