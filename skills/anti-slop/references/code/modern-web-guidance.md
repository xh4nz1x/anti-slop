# Modern Web Guidance (optional external tool)

> **TL;DR**
> - For web UI, CSS layout or animation and client-side JavaScript, look up current platform guidance before building, if the tool is available.
> - It is a separate Google Chrome project run through `npx`. Nothing in this skill depends on it, and no scanner calls it.
> - It sends usage telemetry when online, including search queries. Keep it off with `DISABLE_TELEMETRY=1`.
> - Unavailable? Use official platform documentation and say that the guidance was not consulted.

## 1. Before running anything
- Use it only if the environment allows network commands and the user has not ruled them out. An installed Modern Web Guidance skill can be used as it is.
- It needs Node.js 22 or later; check `node --version`.
- Resolve the published version once, then run exactly that version and record it in the report:
```bash
npm view modern-web-guidance version
DISABLE_TELEMETRY=1 npx modern-web-guidance@<version> search "animate a dialog backdrop"
DISABLE_TELEMETRY=1 npx modern-web-guidance@<version> retrieve <guide-id>
```
- Do not install it into the project's dependencies or change the user's agent setup without being asked.

## 2. Steps
1. Write a short English query that names the web capability. No project, client or file names in it.
2. `search`; pick guides from the results.
3. `retrieve` the chosen ones.
4. Apply them within the project's framework and real browser targets. The tool assumes Baseline Widely available unless the project states its own target.
5. After building, check the result against the guide, including the fallback for browsers that lack the feature.

If a search finds nothing relevant, rephrase once. Then continue from official sources and note the gap.

## 3. Budget
| Mode | Load |
|---|---|
| Lite | one or two guides |
| Standard | guides for the surface being changed |
| Deep | the above plus general HTML, CSS, JavaScript, accessibility, performance and security guides where those areas are touched |

Never load the whole catalog.

## 4. Auditing old web code
`legacy-scan <path>` is for a broad modernization request only, not for a targeted change. Check every finding by hand before changing code. It does not cover everything in the guides; `scripts/code-scan.mjs` and `workflows/code/modernize.md` still apply.

## 5. Telemetry, licence, offline
- The project states that it collects installation counts, the calling agent's name, retrieved guide IDs and the search queries the agent generates, and not raw user prompts. `DISABLE_TELEMETRY=1` opts out. Tell the user when you run it, and leave the opt-out in place unless they choose otherwise.
- Its code is Apache-2.0 and its guides are CC-BY 4.0. Do not copy guides into this skill or the user's repository without keeping their attribution and licence.
- Once cached it can run with `npx --offline`. The first run needs the network.

Facts checked against the project's README and the npm registry, 2026-12. Recheck there if commands fail. Documentation: https://developer.chrome.com/docs/modern-web-guidance
