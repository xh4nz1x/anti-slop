## Deploy

Run `make deploy` from the repository root. The script reads config/prod.yml and uploads about 40 MB to https://example.org/releases. Do not run it with --force unless the lead engineer, Dana Reyes, has approved it.

The log says "release already exists" if the tag was used before.
