#!/usr/bin/env bash
# Empties the database in DATABASE_URL and creates the tables again. For tests only.
set -euo pipefail
: "${DATABASE_URL:?Set DATABASE_URL to a test database}"
case "$DATABASE_URL" in *test*|*localhost*|*127.0.0.1*) ;; *) echo "Refusing: this does not look like a test database" >&2; exit 1;; esac
case "$DATABASE_URL" in
  file:*) file=${DATABASE_URL#file:}; rm -f "$file" "$file-wal" "$file-shm" ;;
  *) psql "$DATABASE_URL" -qc 'drop schema public cascade; create schema public;' ;;
esac
npx payload migrate
