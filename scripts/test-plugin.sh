#!/usr/bin/env bash
# Installs the events plugin into a site that is already set up, the way its owner would, and builds the site again.
set -euo pipefail
root=$(cd "$(dirname "$0")/.." && pwd)
site=${1:?Usage: scripts/test-plugin.sh <site folder>}
packs=$(mktemp -d)
(cd "$root" && npm pack -w word-next-plugin-events --pack-destination "$packs" >/dev/null)
cd "$site"
npx wn plugin add "$(ls "$packs"/*.tgz)"
ls migrations/* | grep plugin_events
npm run db:migrate
npx wn plugin list
npm run check
npm run typecheck
npm run build
echo "✔ The events plugin is installed in $site"
