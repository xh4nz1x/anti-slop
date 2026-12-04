# Dependency and version policy

> **TL;DR**
> - Default: the latest stable version that fits the project and its targets.
> - A version is "current" only if checked in this task against a primary source.
> - Fewer dependencies: the platform and standard library first.

## 1. Versions
1. No alpha, beta, nightly, canary or release candidate without a stated reason and the user's consent.
2. No major upgrade for the number. Weigh breaking changes, runtime support, neighbouring packages and migration cost.
3. Where a project has LTS lines, prefer a supported one over the newest unsupported one.
4. Do not lower declared compatibility without a reason.
5. Do not raise the minimum Node.js, Python or browser version because a new API is nicer.
6. New projects: a current stable runtime that the targets and libraries support.
7. Pin through the manifest and lock file. No `@latest` for production dependencies in a finished app.
8. Group safe patch and minor updates; each major update separately, with tests and a changelog entry.

## 2. Adding a library
Answer before proposing it: which problem, and why current means fail; does the platform already do it; does the package exist under exactly that name; is it maintained; license; size, transitive dependencies and bundle or runtime cost; support for the needed platforms; who maintains the integration later.

## 3. Report format
| Package | Current | Latest suitable stable | Checked (date, source) | Support status | Fits the stack | Breaking changes | Recommendation |
|---|---|---|---|---|---|---|---|
| name | 1.2.0 | 1.4.1 | date, registry or release notes URL | supported / deprecated / unknown | yes / no, why | none known / link | update / keep / defer |

Unknown stays "unknown". `scripts/version-audit.mjs` fills versions, dates and deprecation notices; support lines and breaking changes come from the release notes.

## 4. Deprecations
Confirm that the API is deprecated in the version the project runs, and that the replacement exists there.
