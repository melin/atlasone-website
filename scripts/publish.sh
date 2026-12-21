#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
test "$(git branch --show-current)" = main
test -z "$(git status --porcelain)" || { echo '请先提交工作区改动'; exit 1; }
git fetch origin
test "$(git rev-parse HEAD)" = "$(git rev-parse origin/main)"
for ref in $(node -p "require('./versions.json').versions.map(v=>v.branch).join(' ')"); do
  if git show-ref --verify --quiet "refs/heads/$ref"; then
    test "$(git rev-parse "$ref")" = "$(git rev-parse "origin/$ref")" || { echo "$ref 与远端不一致"; exit 1; }
  fi
done
npm run build:versions -- "$@"
work=$(mktemp -d)
git worktree add --detach "$work" origin/gh-pages
trap 'git worktree remove --force "$work"' EXIT
rsync -a --delete --exclude=.git --exclude=CNAME site/atlasone-website/ "$work/"
git -C "$work" add -A
git -C "$work" diff --cached --quiet && exit 0
git -C "$work" diff --cached --stat | tail -1
git -C "$work" commit -q -m "发布多版本手册 ${1:-全部版本}" -m "来源 $(git rev-parse --short HEAD)" -m 'FRS: N/A 发布网站静态资源'
git -C "$work" log -1 --oneline
git -C "$work" push origin HEAD:gh-pages
