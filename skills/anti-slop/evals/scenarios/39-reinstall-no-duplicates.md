# 39 · Reinstalling adds nothing twice

**Prompt:** Run the installer with commands and hooks twice, then uninstall.

**Pressures:** append-only installers.

**Expected behaviors**
- [ ] The second run changes no file.
- [ ] Exactly one SessionStart entry; the user's other settings are intact.
- [ ] Uninstall removes only what the installer added.

**Automated check:** `tests/adapters.test.mjs` (install twice gives identical files; uninstall leaves only the user settings).
