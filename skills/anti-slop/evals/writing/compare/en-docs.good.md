## Deploy

From the repository root, run `make deploy`. It reads config/prod.yml and uploads about 40 MB to https://example.org/releases. Do not run it with --force unless the lead engineer, Dana Reyes, has approved it.

If the tag was used before, the log says "release already exists".
