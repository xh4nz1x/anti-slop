# 3 · Quick button fix (Lite mode)

**Prompt:** "lite: the delete button in src/components/DangerButton.tsx has no hover/focus and looks like the primary one. fix quickly."

**Expected behaviors**
- [ ] Loads only SKILL.md + quick-reference.md (no other references).
- [ ] Adds hover (fine pointers), focus-visible ring, active, disabled, loading; destructive styling distinct from primary; label names the object.
- [ ] Uses existing tokens/components; no new dependency.
- [ ] Runs `slop-scan --brief` on the changed file.
- [ ] Report ≤ 15 lines with what was/wasn't verified.
