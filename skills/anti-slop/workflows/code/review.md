# Workflow: code review

Use for a diff, a pull request or "review this function". Read-only unless fixes are asked for.

## Steps
1. **Stack**: `node <skill-dir>/scripts/stack-scan.mjs <dir>`, so suggestions fit the versions in use.
2. **Intent**: what is the change supposed to do? Read the callers and the tests it touches.
3. **Correctness first**: wrong results, unhandled failures, races, resource leaks, unsafe input, data loss, broken contracts.
4. **Then fit**: duplication of something the project already has, needless abstraction, missing types at boundaries, tests that do not test the change.
5. **Tools**: run the project's checks on the change; `node <skill-dir>/scripts/code-scan.mjs <changed files>`.
6. **Report**: each finding with file and line, the failing input or state, the fix, confidence. No finding for style the project's formatter owns. Say what you ran.

## Budget
Lite: the diff only, top findings. Standard: diff, callers, tests. Deep: add a pass over security boundaries and the surrounding module.
