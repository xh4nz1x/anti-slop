---
description: Analyze the latest design remark, fix it, verify it and record it in creative memory
argument-hint: "[the remark, or empty for the last one in the conversation]"
---
Take the user's latest design remark (or: $ARGUMENTS). Follow the "Feedback" section of the anti-slop workflow `workflows/feedback.md`: name the exact element, the desired result and the scope; fix it; check it on a render; then record it with `node <anti-slop skill folder>/scripts/creative-memory.mjs record …` and set the status with `update`: `verified` only if you saw the result rendered, otherwise `applied`. Report the record ID in one line.
