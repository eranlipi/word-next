#!/usr/bin/env bash
# Packs this site with "wn server", starts it as a web host does (from a Git clone, loaded with require()),
# tests it in the browser, and replaces it with a new version to see that the content stays.
set -euo pipefail
root=$(cd "$(dirname "$0")/.." && pwd)
work=${1:-$(mktemp -d)}
mkdir -p "$work"
work=$(cd "$work" && pwd)
export PAYLOAD_SECRET=only-for-tests SITE_URL=http://localhost:3000
cd "$root"

export DATABASE_URL="file:$work/source/site.db" MEDIA_DIR="$work/source/media"
mkdir -p "$work/source/media"
npm run db:migrate
npm run seed
npx wn server "$work/packed" --with-content
git -C "$work/packed" init -q -b deploy
git -C "$work/packed" add -A
git -C "$work/packed" -c user.name=ci -c user.email=ci@example.com commit -qm "Server build"

export DATABASE_URL="file:$work/content/site.db" MEDIA_DIR="$work/content/media" SETUP_CODE=ci-setup-code SITE_HIDDEN=true NODE_ENV=production PORT=3000
server=
stop() { if [ -n "$server" ]; then kill "$server" 2>/dev/null || true; wait "$server" 2>/dev/null || true; server=; fi; }
trap stop EXIT
deploy() { # <version>
  stop
  git clone -q "$work/packed" "$work/$1"
  (cd "$work/$1" && npm install --no-audit --no-fund && echo "require('./start.js')" > host.cjs)
  (cd "$work/$1" && exec node host.cjs) > "$work/$1.log" 2>&1 &
  server=$!
  for _ in $(seq 60); do curl -fs --noproxy localhost -o /dev/null http://localhost:3000/ && return; sleep 1; done
  cat "$work/$1.log"
  exit 1
}
page() { curl -fs --noproxy localhost "http://localhost:3000$1"; }

deploy v1
page / | grep -q noindex
image=$(page / | grep -oE '/api/media/file/[^" ?&\\]+' | head -1 || true)
if [ -n "$image" ]; then page "$image" > /dev/null; fi
(cd "$root" && NODE_ENV=test npx playwright test server)

rm -rf "$work/v1"
deploy v2
page /kept > /dev/null
if grep -q "first content" "$work/v2.log"; then echo "The new version replaced the content."; exit 1; fi
echo "✔ The packed site starts, and a new version keeps the content"
