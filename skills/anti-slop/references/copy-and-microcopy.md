# Copy and microcopy

> **TL;DR**
> - Specific beats impressive: a real noun, number or consequence in every claim. If a competitor could paste the sentence unchanged, rewrite it.
> - Strip AI rhetoric: hype verbs, "not X but Y", triads, faux-insight setups, em-dash rhythm, emoji bullets, exclamation marks.
> - Buttons are verb + object; errors say what happened and what to do; empty states explain and offer one action.
> - Never invent facts. Missing information becomes a visible, honest slot ("Pricing to be announced").
> - Longer prose, articles and any non-UI text: see `references/writing/writing-core.md` and `workflows/writing/audit.md`.
> - Works for any language: lists below include English and Russian; apply the same logic to others.

## Contents
1. Principles · 2. Watch-list vocabulary (EN/RU) · 3. AI rhetoric patterns · 4. Headlines & value props · 5. CTAs & buttons · 6. Errors · 7. Empty states · 8. Confirmations & destructive actions · 9. Loading & progress · 10. Notifications & toasts · 11. Forms · 12. Numbers, dates, plurals · 13. Honesty slots · 14. Voice & terminology · 15. Rewrite examples

## 1. Principles
- Lead with what the user gets, in their words. Name the audience, job, outcome.
- One idea per sentence. Short words. Active voice. Present tense.
- Cut filler: simply, just, easily, please note, in order to, kindly, «просто», «легко», «всего лишь», «обратите внимание».
- UI copy is functional: labels describe, buttons act, help text prevents errors.
- Sentence case. No period on labels, buttons, list items; periods on full sentences.
- Copy is part of the design budget: ~80 words per marketing screen; hero = headline + one sentence + action.

## 2. Watch-list vocabulary
A watch-list, not a ban: flag when used without concrete content or evidence. Replace with what the product actually does.

**English:** unlock, unleash, elevate, empower, supercharge, turbocharge, seamless(ly), effortless(ly), frictionless, revolutionize, revolutionary, game-changing, game-changer, next-gen(eration), cutting-edge, state-of-the-art, world-class, best-in-class, industry-leading, robust, powerful, magic(al), future-proof, leverage, streamline, synergy, holistic, delve, harness (the power of …), navigate (the landscape), in today's fast-paced world, take X to the next level, all-in-one, one-stop, reimagine(d), transform(ative), boost your productivity, built for the future, designed for modern teams, AI-powered (as a sticker), "your ___, supercharged".

**Russian:** революционный, инновационный, передовой, уникальный (без доказательства), мощный, бесшовный, магия/волшебство, раскройте (весь) потенциал, выведите на новый уровень, прокачайте, умный (без объяснения), всё в одном, лучшее решение, эффективное решение, современное решение, комплексный подход, в современном мире, в эпоху цифровизации, откройте для себя, погрузитесь в, идеально подходит для, станьте частью, нам доверяют тысячи, легко и просто, на базе ИИ (как наклейка).

## 3. AI rhetoric patterns
| Pattern | Example | Fix |
|---|---|---|
| Contrast formula | "It's not a tool, it's a partner." / «Это не просто сервис, а…» | Say the thing: "It drafts replies from your past tickets." |
| Rhythmic triad | "Fast. Secure. Simple." / «Быстро. Надёжно. Удобно.» | One concrete property with proof. |
| Faux insight | "Here's the thing:", "What nobody tells you", «Вот в чём секрет» | Delete the setup. |
| Rhetorical question opener | "Tired of spreadsheets?" | State the outcome. |
| Em-dash rhythm | "Ship faster — without the chaos — every time." | Periods and commas. |
| Colon reveal | "The result: pure magic." | State the result with a number. |
| Grandiose scope | "for everyone, everywhere" | Name who it's for. |
| Hedged hype | "potentially transform how you might work" | Concrete claim or nothing. |
| Emoji bullets | "🚀 Fast setup ✨ Smart AI" | Plain list; icons only if they carry meaning. |
| Dot-joined slogans | "Fast · Secure · Simple" | Sentences. |
| Exclamation enthusiasm | "You're all set!" | "Account created." |
In Russian, the dash is grammatical (тире между подлежащим и сказуемым) — flag rhythm-crutch use, not correct punctuation.

## 4. Headlines & value props
- Formula options: **[Outcome] for [audience]**, **[What it does] + [proof]**, **[Job] without [specific pain]**.
- "Invoices, payroll and expenses for teams of 5 to 50" beats "The all-in-one platform for modern teams".
- "Turn support tickets into answers your team can reuse" beats "Build faster. Ship smarter."
- Subline: one sentence that adds how/for whom/proof, not a rephrase.
- One hard fact on the first screen (price, real number with source, supported platforms, time to set up).
- Section headings ≤ 6–8 words and carry the point ("Exports match your accountant's format", not "Powerful exports").

## 5. CTAs & buttons
- Verb + object naming what happens: "Start 14-day trial", "Create invoice", "Download PDF (2.4 MB)", «Создать счёт», «Скачать отчёт».
- Primary = most likely next step. Secondary = alternative path ("See pricing", "Read the docs"), never a second "Get started".
- Login is a quiet text link, not a competing button.
- Don't promise what the click doesn't do ("Get started free" → card form).
- Destructive buttons name the object: "Delete project", not "Confirm".
- Avoid "Submit", "OK", "Yes/No" in dialogs; use the action ("Discard changes" / "Keep editing").

## 6. Errors
Structure: **what happened → why (if known and useful) → what to do**. Keep the user's input.
- "Card declined by your bank. Try another card or contact your bank." not "Payment failed."
- "This email is already registered. Log in or reset your password." not "Error: duplicate key".
- Inline field errors: specific and short ("Enter a date after 1 Jan 2024").
- No blame ("You entered an invalid…"), no "Oops", no jokes on errors that cost money or data.
- Status mapping (web apps): 400 → field-level validation; 401 → sign-in prompt keeping return URL; 403 → "You don't have access" + who to ask; 404 → not found + route back; 409 → conflict explained + resolution; 429 → "Too many attempts, try again in 30 s"; 5xx → generic apology + retry + status/support link.

## 7. Empty states
- First use: what this area is for + one action ("No invoices yet. Create your first invoice or import from CSV.").
- No results: say the query/filters + offer to clear them ("No results for 'acme' in Archived. Clear filters").
- Cleared/done: brief, calm confirmation ("Inbox clear").
- Error-empty: different from empty, say it failed and offer retry.
- An illustration is optional; if used, one consistent style and small.

## 8. Confirmations & destructive actions
- Prefer undo for reversible actions ("Moved to Trash. Undo").
- Confirm irreversible ones with the object and consequence: "Delete 'Q3 report' and its 14 comments? This can't be undone."
- High-risk: type-to-confirm the name.
- Don't confirm harmless actions.

## 9. Loading & progress
- < 150ms: nothing. 150ms–2s: spinner or skeleton. > 2s: say what's happening ("Generating report…"). > 10s: progress with estimate, allow leaving.
- Don't say "Loading…" for everything; describe the object ("Loading invoices…").
- No anthropomorphic filler ("Hang tight! 🧠").

## 10. Notifications & toasts
- Past tense for completed: "Invoice sent to anna@example.com."
- Include the object and an action when useful (Undo, View).
- Errors persist until dismissed; success can auto-dismiss (≥ 4–6 s, pause on hover/focus).

## 11. Forms
- Labels are nouns ("Email"), not instructions. Help text explains format or why you ask.
- Placeholder only as example ("name@company.com"), never as label.
- Mark optional fields (the minority). Explain password rules before typing.
- Submit button names the result ("Create account").

## 12. Numbers, dates, plurals
- `Intl.NumberFormat`, `Intl.DateTimeFormat`, `Intl.RelativeTimeFormat`, `Intl.PluralRules`; never string concatenation ("1 members", «1 участников»).
- Russian has 3+ plural forms (1 участник, 2 участника, 5 участников); use `Intl.PluralRules('ru')`.
- Relative time for recent ("5 min ago"), absolute after ~7 days ("12 Mar 2026").
- Deltas state the comparison: "+12% vs last month".
- Units always; consistent precision; no false precision ("98.73% satisfied").

## 13. Honesty slots
When a fact is missing: show a clear placeholder the owner will replace, or marked sample content (SKILL.md §8). Omit the element only if the reader doesn't need it.
- "Customer quote — to be added" (in drafts), "Venue to be announced", "Pricing on request" (if true).
- Forms without a backend: "This form isn't connected yet; nothing will be sent."
- Demos and drafts: sample prices, services and hours are fine with a visible mark ("Пример цен, замените на свои", "Sample prices"). Mark them on the page, not only in the report.
- Mark assumptions in the report, not as facts on the page.
- Never: invented testimonials, logos, user counts, ratings, awards, uptime, certifications, team members. No plausible-looking addresses or phone numbers: sample contacts must be obviously non-working.

## 14. Voice & terminology
- Write a mini glossary: one term per concept (project vs workspace), one verb per action (delete vs remove vs archive, different meanings).
- Voice: 3 adjectives with do/don't examples, derived from Character in the Direction.
- Consistent capitalization of product nouns.

## 15. Rewrite examples
| Slop | Better |
|---|---|
| Unlock the power of your data with AI-powered insights | See which customers are likely to churn this month, and why |
| Seamless collaboration for modern teams | Comment on any cell; changes sync for everyone in under a second |
| Get started for free | Start free (no card, up to 3 projects) |
| Welcome back, Alex! 👋 | Alex Rivera · 3 invoices due this week |
| Something went wrong. Please try again. | We couldn't save your changes (connection lost). Your edits are kept, retry when you're online. |
| No data | No orders in the last 7 days. Change date range |
| Раскройте потенциал вашего бизнеса с помощью ИИ | Сервис сам сверяет выписку с актами и показывает расхождения |
| Это не просто CRM — это ваш партнёр | CRM для студий до 20 человек: сделки, счета и задачи в одном окне |
