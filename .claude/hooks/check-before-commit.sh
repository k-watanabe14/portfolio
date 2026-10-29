#!/bin/sh
# エージェントがコミットする前に `npm run check` を流し、落ちたらコミットさせない（docs/rules/test.md 3章）。
# .claude/settings.json が、`git commit` を含むコマンドのときだけ呼ぶ。
#
# push の前のフックは本人の push でしか流れないので、通っていないコミットを積むと本人の push で落ちる。
# 終了コード 2 を返すと Claude Code がコミットを止め、標準エラーを Claude に渡す
cd "$CLAUDE_PROJECT_DIR" || exit 2
if ! out=$(sh scripts/check-one-at-a-time.sh 2>&1); then
  printf '%s\n\nnpm run check で落ちたので、コミットを止めました。直してからコミットしてください。\n' \
    "$(printf '%s\n' "$out" | tail -n 60)" >&2
  exit 2
fi
