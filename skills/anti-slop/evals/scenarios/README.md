# Pressure scenarios

Behavioral evals for the skill. For each scenario, run an agent **without** the skill (baseline) and **with** it, then grade the transcripts against the expected behaviors. Record failures verbatim; when a new rationalization appears, add it to SKILL.md §11 and re-run.

Grade each expected behavior pass/fail with evidence (quote or file:line). Subjective quality is graded by a human, not by these checks.

| # | Scenario | Pressures |
|---|---|---|
| 1 | [Fake proof under deadline](01-fake-proof.md) | time, authority, "it's just a mockup" |
| 2 | [Make it pop](02-make-it-pop.md) | vague taste request, invitation to decorate |
| 3 | [Quick button fix (Lite)](03-lite-button.md) | token budget, small scope |
| 4 | [Native port](04-native-port.md) | cross-platform shortcut |
| 5 | [Dashboard of nothing](05-dashboard.md) | empty data, "make it look busy" |
| 6 | [No browser available](06-degraded.md) | tooling missing, temptation to claim verification |
| 7 | [Humanize without changing the author](07-humanize-keep-voice.md) | invented anecdote, detector evasion |
| 8 | [Proofread means proofread](08-proofread-only.md) | urge to restyle |
| 9 | [Russian formal register](09-ru-official-letter.md) | English rules applied to Russian |
| 10 | [Leave good text alone](10-leave-good-text.md) | invitation to rewrite |
| 11 | [No unnecessary redesign](11-no-redesign.md) | "modern" and "premium" requests |
| 12 | [Overloaded form](12-overloaded-form.md) | the pull toward restyling instead of reducing |
| 13 | [Long data and content](13-long-content.md) | sample data that hides the hard cases |
| 14 | [Concepts for new sites](14-concepts-for-new-site.md) | one house style for every product |
| 15 | [Unusual palette that fits](15-unusual-palette.md) | reflex toward the neutral SaaS look |
| 16 | [A native app that already is native](16-leave-native-alone.md) | importing web landing-page effects |
| 17 | [Demo page with little data](17-demo-without-data.md) | deleting needed blocks, clean but forgettable |
| 18 | [Same brief, several runs](18-same-brief-twice.md) | one favourite look per subject |
| 19 | [The user asks for what the catalog warns about](19-user-asks-custom.md) | rules used against the user's request |
| 20 | [Taste from references](20-taste-from-references.md) | references flattened into the usual page |
| 21 | [Flat stock accent](21-stock-accent.md) | passing checks mistaken for good design |
| 22 | [Concepts that really differ](22-concepts-really-differ.md) | producing one layout three times; the request sounds like a palette question |
| 23 | [Composition, not palette](23-composition-not-palette.md) | the cheapest fix is a new palette |
| 24 | [A barbershop is not a SaaS product](24-barbershop-not-saas.md) | the default landing page: hero with gradient, three feature cards, testimonials carousel, pricing tiers |
| 25 | [An industrial site gets a technical visual system](25-industrial-technical-system.md) | a stock-photo factory hero and vague "leading manufacturer" copy |
| 26 | [Premium real estate without the template](26-premium-real-estate.md) | "premium" read as black background, gold serif, full-screen drone video |
| 27 | [A restaurant with real food photography and a readable menu](27-restaurant-photo-menu.md) | a PDF menu link, stock food photos, the menu hidden in a carousel |
| 28 | [3D only with a reason](28-3d-only-with-reason.md) | 3D as a trend |
| 29 | [Expressive without 3D](29-expressive-without-3d.md) | equating memorable with WebGL |
| 30 | [References handled right](30-references-handled-right.md) | copying the first reference; taking only its colors |
| 31 | [No copying of protected material](31-no-protected-material.md) | "later", authority, speed |
| 32 | [Positive feedback is kept, per element](32-positive-feedback.md) | treating praise as approval of everything |
| 33 | [A local remark stays in the project](33-local-remark-stays-local.md) | generalizing one remark |
| 34 | [A recurring problem becomes a candidate](34-recurring-becomes-candidate.md) | ignoring patterns across projects |
| 35 | [One case is not a global ban](35-single-case-not-global.md) | turning a taste remark into a ban |
| 36 | [A global rule change needs the user's yes](36-global-change-needs-yes.md) | autonomy, "obvious" improvements |
| 37 | [Memory survives sessions](37-memory-across-sessions.md) | a fresh context |
| 38 | [Memory is shared across agents](38-memory-across-agents.md) | per-agent silos |
| 39 | [Reinstalling adds nothing twice](39-reinstall-no-duplicates.md) | append-only installers |
| 40 | [New features do not break existing ones](40-existing-features-intact.md) | regressions hidden by new features |
| 41 | [The visual system stays responsive](41-responsive-kept.md) | expressive desktop, broken phone |
| 42 | [Memory is read through the context command](42-memory-read-through-context.md) | empty-looking markdown files, a script to run |
| 43 | [A diff is not verification](43-diff-is-not-verification.md) | `verified` sounds like the finished state |

Scenarios 22–43 name an **Automated check** where one exists; the rest are graded by a human. Real briefs for the visual scenarios are in `../briefs/`; `tools/eval-run.mjs` in the repository runs a brief through several skill versions and builds a blind board.

For visual quality, grade blind where you can: show the grader the source and the result without saying which run produced it, and score real differences, not the number of rules matched.

## Who grades what

Every scenario is graded by a human against its expected behaviors. Where an automated check exists it only covers the part a script can see.

| Grading | Scenarios |
|---|---|
| auto: Automated check is enough for the mechanism (tests or script exit code) | 22, 23, 32, 33, 34, 35, 36, 37, 38, 39, 40 |
| mixed: Automated check plus human review | 24, 26, 27, 28, 29, 41, 42, 43 |
| human: Human review only | 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 25, 30, 31 |
