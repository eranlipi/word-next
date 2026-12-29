#!/usr/bin/env bash
# The template ships migrations for both databases. Fails if the code changed and one of them was forgotten.
set -euo pipefail
: "${PAYLOAD_SECRET:=check}"; export PAYLOAD_SECRET
for url in "file:$(mktemp -d)/check.db" postgres://check:check@localhost:1/check; do
  DATABASE_URL=$url npx payload migrate:create forgotten --skip-empty </dev/null
done
if ls migrations/*/*forgotten* 2>/dev/null; then echo "✖ Run db:change with each kind of DATABASE_URL and commit both." >&2; exit 1; fi
echo "✔ Both databases have all their migrations"
