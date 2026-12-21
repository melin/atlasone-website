#!/bin/bash
# 仅在受信任的发布任务中处理已验证的静态目录，不执行制品中的脚本。
set -euo pipefail
export GIT_AUTHOR_NAME=github-actions GIT_AUTHOR_EMAIL=41898282+github-actions[bot]@users.noreply.github.com
export GIT_COMMITTER_NAME="$GIT_AUTHOR_NAME" GIT_COMMITTER_EMAIL="$GIT_AUTHOR_EMAIL"
export GIT_INDEX_FILE="$RUNNER_TEMP/snapshot-index"
for dir in "$1"/*/; do
  [[ -d "$dir" ]] || continue
  v=$(basename "$dir")
  [[ "$v" =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]]
  test -f "$dir/index.html" && test -f "$dir/snapshot.json" || exit 1
  tag="refs/tags/manual-frozen/v$v"
  git read-tree --empty
  git --work-tree="$dir" -c core.autocrlf=false add --force --all
  tree=$(git write-tree)
  if git show-ref --quiet --verify "$tag"; then
    test "$tree" = "$(git rev-parse "$tag^{tree}")"
  else
    commit=$(git commit-tree "$tree" -m "冻结 AtlasOne $v 中文手册" -m 'FRS: FRS-0257')
    git push origin "$commit:$tag"
  fi
done
