#!/bin/sh
# `npm run check` を、この作業コピーの中でひとつずつ流す（docs/rules/test.md 3章）。
# push の前（.githooks/pre-push）と、エージェントのコミットの前（.claude/hooks/check-before-commit.mjs）が使う
set -e

# **同じ作業コピーで2つの検査が同時に走ると、ビルドが `.next` を取り合う。**
# Dashboard も同じ錠を持っている。`mkdir` は不可分なので、これを錠に使う。
# 錠は作業コピーごとの git の置き場所に作るので、worktree どうしは待ち合わない
LOCK="$(git rev-parse --git-dir)/check.lock"
waited=0
while ! mkdir "$LOCK" 2>/dev/null; do
  # 落ちたまま残った錠は捨てる（10分より古いもの）
  if [ -n "$(find "$LOCK" -maxdepth 0 -mmin +10 2>/dev/null)" ]; then
    rmdir "$LOCK" 2>/dev/null || true
    continue
  fi
  [ "$waited" -eq 0 ] && echo "別の検査が流れています… 空くまで待ちます"
  sleep 2
  waited=$((waited + 2))
  if [ "$waited" -ge 300 ]; then
    echo "別の検査が終わりません（rmdir $LOCK で外せます）"
    exit 1
  fi
done
trap 'rmdir "$LOCK" 2>/dev/null || true' EXIT

npm run check --silent
