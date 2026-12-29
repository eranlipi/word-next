#!/usr/bin/env bash
# Creates a site exactly as a new user would, from the packed npm packages instead of the registry, and builds it.
set -euo pipefail
root=$(cd "$(dirname "$0")/.." && pwd)
work=${1:-$(mktemp -d)}
mkdir -p "$work/packs"
cd "$root"
npm pack -w @word-next/core -w create-word-next --pack-destination "$work/packs" >/dev/null
cd "$work"
npm exec --yes --package="$(ls "$work"/packs/create-word-next-*.tgz)" -- create-word-next my-site --lang "${SITE_LANG:-en}" --template "${TEMPLATE:-starter}" --skip-install
cd my-site
npm pkg set "dependencies.@word-next/core=file:$(ls "$work"/packs/word-next-core-*.tgz)"
npm install --no-audit --no-fund
test ! -L node_modules/@word-next/core
npm run check
npm run typecheck
npm run build
echo "✔ A site from the npm packages builds: $work/my-site"
