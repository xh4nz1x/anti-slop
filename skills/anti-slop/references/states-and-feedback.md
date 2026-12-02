# States and feedback

> **TL;DR**
> - The happy path is a third of the design. Every screen needs: loading, empty (first use / no results / cleared), error (field / page / partial), success, disabled, offline, no-permission, and long/odd content.
> - Timing: nothing < 150ms; indicator after 150–300ms, shown ≥ 300ms; describe the work after ~2s; real progress after ~10s.
> - Feedback appears where the action happened. Toasts for background results only. Errors persist.
> - Prefer undo over confirm; confirm irreversible actions with the object's name.

## Contents
1. State inventory · 2. Loading · 3. Empty states · 4. Errors · 5. Success & save state · 6. Optimistic UI · 7. Destructive actions · 8. Permissions & plans · 9. Offline & sync · 10. Real-time & stale data · 11. Checklist

## 1. State inventory
For each screen/component, list which apply and design each:
`initial loading · refreshing · empty-first-use · empty-no-results · empty-cleared · partial data · error-field · error-page · error-partial (one widget failed) · success · saving/saved/unsaved · disabled (with reason) · read-only · no permission · plan-limited · offline · stale · long content · one item · many items (1000+)`.
Add a dev-only switcher (Demo / Empty / One / Worst case / 1,000 rows / Error) to review them quickly.

## 2. Loading
| Duration | Pattern |
|---|---|
| < 150ms | nothing (avoid flicker) |
| 150ms–1s | skeleton (content) or inline spinner (actions) |
| 1–2s+ | skeleton + keep layout; for actions, button shows pending label |
| > 2s | say what's happening ("Importing 1,240 contacts…") |
| > 10s | determinate progress, estimate, allow leaving/backgrounding, notify on completion |
- Delay showing the indicator ~150–300ms, then keep it ≥ 300ms to avoid flashes.
- Skeletons match the final layout (same heights/columns); don't skeleton instant content; no shimmer storms — a subtle, slow pulse or static blocks.
- Refreshing existing data: keep old data visible with a small indicator; don't blank the screen.
- Screen readers: `aria-busy` on the region; use `<progress>` for determinate progress; don't spam "Loading" announcements.
- Never fake progress or add artificial delays.

## 3. Empty states
- First use: purpose + one primary action + optional secondary (import, template, docs).
- No results: echo query/filters, offer "Clear filters", suggest spelling or broader scope.
- Cleared: short calm confirmation.
- Keep the page frame (headers, filters) so users stay oriented.
- Illustrations optional, small, consistent style; never a giant sad robot.

## 4. Errors
- Field: inline, next to the field, on blur/after interaction; focus first invalid field on submit; summary for long forms.
- Page: explain + retry + route back; keep nav.
- Partial: the failing widget shows its own error and retry; the rest of the page works.
- Preserve user input always. Never clear a form on error.
- Technical details behind "Show details" (copyable id for support).
- Announce with `role="alert"` only for blocking errors; field errors via `aria-describedby` + `aria-invalid`.

## 5. Success & save state
- Inline confirmation near the action ("Saved" next to the field/section) for routine actions; toast for background completion; full success screen only for major milestones (payment, onboarding finish).
- Autosave: "Saving…" → "Saved · 2 min ago"; error state with retry; guard unsaved changes on navigation.
- After create: take the user to the created object or highlight it in the list.

## 6. Optimistic UI
- Use for frequent, low-risk, likely-to-succeed actions (like, rename, reorder, toggle).
- On failure: roll back visibly and explain; offer retry.
- Don't use for payments, irreversible operations, or actions with server-side validation likely to fail.

## 7. Destructive actions
- Reversible → do it + Undo (toast 5–10 s) + Trash/Archive.
- Irreversible → confirmation dialog naming object and consequence; destructive button labelled with the verb; Cancel focused by default for high risk; type-to-confirm for catastrophic ones (delete workspace).
- Bulk actions: state the count ("Delete 24 files?").

## 8. Permissions & plans
- No permission: say so, say who can grant it, offer "Request access". Don't hide the existence of features users need to know about; don't show dead buttons.
- Plan limits: show limit and current usage before users hit it; upgrade path that explains what changes.
- Read-only: visually distinct, controls disabled with reason, no fake inputs.

## 9. Offline & sync
- Detect and show offline state non-blockingly; queue changes when possible; show sync status and conflicts with resolution UI.
- Retry with backoff; never infinite spinners.

## 10. Real-time & stale data
- Show "Updated 2 min ago" / live indicator only if truly live.
- New items: a "Show 3 new items" button instead of shifting content under the cursor.
- Numbers updating: `tabular-nums`, no layout jumps, gentle crossfade at most.

## 11. Checklist
- [ ] State inventory written for each screen; each state designed and reachable in dev.
- [ ] Loading timing thresholds applied; skeletons match layout.
- [ ] Empty states have one clear action.
- [ ] Errors: specific, located, input preserved, recoverable.
- [ ] Save state visible; unsaved changes guarded.
- [ ] Destructive actions: undo or named confirmation.
- [ ] Permission/plan/offline states handled.
