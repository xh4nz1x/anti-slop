# Forms

> **TL;DR**
> - Visible labels, 16px inputs on mobile, correct `type`/`autocomplete`/`inputmode`, one column, only the fields you need now.
> - Validate after interaction (`:user-invalid` / on blur), summarize on submit, focus the first error, keep all input.
> - Submit button names the result; pending state blocks double submit; a form without a backend says so — never a fake "Sent!".

## Contents
1. Structure · 2. Fields · 3. Validation · 4. Submission · 5. Long & multi-step forms · 6. Auth forms · 7. Payment forms · 8. Accessibility · 9. Checklist

## 1. Structure
- Single column (two columns only for tightly related short pairs: first/last name, city/ZIP).
- Group related fields with headings or `<fieldset><legend>`.
- Order follows the user's mental model (who → what → how to pay).
- Ask only what's needed now; defer optional profile info. Every field costs completion.
- Width hints: field width roughly matches expected input length (ZIP short, address long).

## 2. Fields
- Label above (top-aligned labels are fastest); left labels only in dense settings tables.
- Help text under the label or field for format/why; error text replaces/augments it.
- Mark optional fields "(optional)" — usually the minority.
- `type`: email, tel, url, number (only for real numbers, not IDs/phones), date (consider custom for ranges), search, password.
- `autocomplete`: name, given-name, email, tel, street-address, postal-code, cc-number, one-time-code, new-password, current-password, etc.
- `inputmode` (numeric, decimal, tel, email, url, search) and `enterkeyhint` (next, done, search, send).
- Mobile: font-size 16px, `autocapitalize="none"` for emails/usernames, `spellcheck="false"` for codes.
- Selects with ≤ 5 options → radios; long lists → searchable combobox; country → native select or combobox with typeahead.
- Dates: allow typing; show format; don't force a calendar for birthdays.
- Phone: one field, accept any formatting, normalize server-side.
- Password: show/hide toggle, paste allowed, rules visible before typing, strength meter optional.

## 3. Validation
- Validate on blur/after interaction (`:user-invalid` in CSS), not on every keystroke for the first entry; once a field is in error, re-validate on input so the error clears as soon as it's fixed.
- On submit: if errors, show an error summary at top (linked to fields) for long forms, focus the first invalid field.
- Messages: specific and actionable ("Enter a 5-digit ZIP code"), not "Invalid input".
- Server errors map back to fields when possible.
- Don't validate format too strictly (names, addresses, emails with plus-addressing, international phones).
- IME-safe Enter: don't submit on Enter while composing (`isComposing`).

## 4. Submission
- Button label = result ("Create account", "Send message", «Отправить заявку»).
- Pending: disable button, show spinner/"Sending…", keep width, prevent double submit, keep form editable state predictable.
- Success: confirm with what happens next ("We'll reply to anna@example.com within 1 business day.").
- Failure: keep everything typed; explain; retry.
- No backend: say "This form isn't connected yet; nothing will be sent." in development builds — never show fake success.
- Don't use modals for forms unless the task is short and contextual.

## 5. Long & multi-step forms
- Steps only when sections are truly independent; show progress (Step 2 of 4 + names); allow back without losing data; save drafts.
- Review step before irreversible submission.
- Conditional fields appear in place, without jumping layout.

## 6. Auth forms
- Email first, then password or magic link/passkey. Support password managers (`autocomplete`, proper `name`, visible username field).
- One-time codes: `autocomplete="one-time-code"`, `inputmode="numeric"`, paste support across digit boxes (or one field).
- Errors don't leak account existence when security matters; still be helpful ("If an account exists, we sent a link").
- "Forgot password" next to the password field.

## 7. Payment forms
- Use the provider's secure fields; card number with spacing, expiry MM/YY, CVC with help; show accepted cards; total and what's being charged right above the button ("Pay $49.00").
- Show taxes, renewal terms, cancellation policy before payment.

## 8. Accessibility
- Every input has a programmatic label (`<label for>`); groups use `fieldset/legend`.
- Errors: `aria-invalid="true"`, `aria-describedby` pointing to the message; summary with links.
- Required: native `required` + visible indicator.
- Don't rely on placeholder or color. Focus order logical. Custom controls follow APG.

## 9. Checklist
- [ ] Labels visible; placeholder only examples.
- [ ] Types/autocomplete/inputmode set; 16px on mobile.
- [ ] Validation timing correct; messages specific; first error focused; input preserved.
- [ ] Pending/success/failure states; no double submit; no fake send.
- [ ] Only necessary fields; optional marked.
- [ ] Keyboard and screen reader path verified.
