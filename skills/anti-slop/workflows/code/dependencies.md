# Workflow: dependencies and versions

Use for "are we up to date", "should we upgrade X", "which library for Y". Policy: `references/code/dependency-policy.md`.

## Steps
1. **Local facts**: `node <skill-dir>/scripts/version-audit.mjs <dir>` (offline).
2. **Registry facts**: only if the network is allowed, add `--online`. It sends dependency names to the public npm registry and PyPI; exclude private names with `--exclude`. Behind an HTTP proxy set `NODE_USE_ENV_PROXY=1`. Without network, report versions as **not checked**.
3. **Primary sources**: for every package you recommend changing, read its release notes or changelog and the runtime support table. Do not call a version current unless it was checked in this task.
4. **Decide** per package: update, keep or defer. Group safe patch and minor updates; each major update is its own change with tests.
5. **Report** the table from `references/code/dependency-policy.md` §3.

Do not install, upgrade or remove packages in an audit.

## Budget
Lite: the one package asked about. Standard: direct dependencies of one project. Deep: all projects, runtimes in manifests and CI, unused and duplicated dependencies.
