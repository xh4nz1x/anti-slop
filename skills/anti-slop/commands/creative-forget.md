---
description: Delete a specific creative-memory record at the user's request
argument-hint: "<record id or a description of it>"
---
Find the record the user means ($ARGUMENTS): use `node <anti-slop skill folder>/scripts/creative-memory.mjs list` (add `--global` for observations, `prefs` for preferences) if no ID was given, and confirm the match with the user when more than one fits. Then run `forget <id>` and report which files it was removed from.
