#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
test "$(git branch --show-current)" = main
test -z "$(git status --porcelain)" || { echo '请先提交工作区改动'; exit 1; }
git fetch origin
test "$(git rev-parse HEAD)" = "$(git rev-parse origin/main)"
version=${1:-all}
node -e 'if (process.argv[1] !== "all" && !require("./versions.json").versions.some(v=>v.id===process.argv[1])) process.exit(1)' -- "$version"
gh workflow run docs-deploy.yml --repo melin/atlasone-website --ref main -f version="$version"
