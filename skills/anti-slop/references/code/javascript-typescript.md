# JavaScript and TypeScript

> **TL;DR**
> - Check the target runtime and browsers first (`engines`, browserslist, tsconfig `target` and `lib`, CI).
> - Newer syntax is optional. Use it when it makes code safer or clearer.
> - At external boundaries: `unknown`, validation, explicit types. Inside: let inference work.

## Check
- Modules: ESM where the project is ESM; do not mix styles in one package.
- `const` and `let`; `async`/`await`; every long request can be cancelled (`AbortController`) and has a timeout.
- Errors: nothing swallowed silently; `catch` values treated as `unknown`; `cause` kept when rethrowing.
- Races: stale responses, double submits, unawaited promises, effects without cleanup.
- Platform APIs before home-made code: `fetch`, `URL`, `URLSearchParams`, `Intl`, `structuredClone`, `Map`, `Set`. Check support before newer additions such as `Object.groupBy`.
- `null`, `undefined`, `0` and `''` handled on purpose (`??` versus `||`).

## TypeScript
- No `any` without a reason; `unknown` plus narrowing.
- No `as` to silence a real mismatch; double assertions point at a wrong type upstream.
- Discriminated unions for states that exclude each other; `satisfies` to check without widening; `as const` and template literal types where they remove duplication.
- Types for DTOs and other external data, validated at runtime. A type alone checks nothing at runtime.
- `strict` on for new projects. Turning it on in an old one is its own task.

## Leave alone
`any` inside a generic constraint, `XMLHttpRequest` for upload progress, CommonJS in a package that publishes CommonJS, older syntax required by a promised target.
