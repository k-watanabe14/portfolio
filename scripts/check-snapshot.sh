#!/bin/sh
# `npm run check` を、コミットする中身だけを取り出した場所で流す（docs/rules/test.md 3章）。
#   引数なし：ステージした中身（.githooks/pre-commit）
#   引数にコミット：そのコミットの中身（.githooks/pre-push）
#
# **作業ツリーでは流さない。** ほかのセッションの書きかけの変更が混ざると、
# 通るはずのコミットが止まり、壊れたコミットが通る。ビルドの途中にファイルが変わると、ビルドも壊れる。
# 取り出した場所はそのたびに別なので、同時に流しても `.next` もポートも取り合わない
set -eu

root=$(git rev-parse --show-toplevel)
cd "$root"

if [ $# -eq 0 ]; then
  tree=$(git write-tree)
else
  tree=$(git rev-parse "$1^{tree}")
fi

# 同じ中身を2度流さない（コミットの前に通った中身を、push の前にもう一度流さない）
passed="$(git rev-parse --git-common-dir)/check-passed"
if [ -f "$passed/$tree" ]; then
  echo "この中身は検査を通っています（${tree}）"
  exit 0
fi

dir=$(mktemp -d "${TMPDIR:-/tmp}/portfolio-check.XXXXXX")
# 片付けで終了コードを上書きしない（macOS の sh は、EXIT の trap の最後のコマンドの値を返す）
trap 'status=$?; rm -rf "$dir"; exit $status' EXIT
trap 'exit 130' HUP INT TERM

if [ $# -eq 0 ]; then
  git checkout-index -a --prefix="$dir/"
else
  git archive "$1" | tar -x -C "$dir"
fi

# **node_modules はリンクにできない。** Turbopack が、根の外を指すリンクを読まない。
# macOS は容量を使わない複製（-c）、Linux は固いリンク（-l）で写す
copy() {
  cp -cR "$1" "$2" 2>/dev/null || cp -al "$1" "$2" 2>/dev/null || cp -R "$1" "$2"
}
copy node_modules "$dir/node_modules"
if [ -d .next/cache ]; then
  mkdir -p "$dir/.next"
  copy .next/cache "$dir/.next/cache"
fi

port=$(node -e 'const s = require("node:net").createServer().listen(0, () => { console.log(s.address().port); s.close(); });')

echo "検査中…（${dir}）"
(cd "$dir" && E2E_PORT="$port" npm run check --silent)

mkdir -p "$passed"
touch "$passed/$tree"
