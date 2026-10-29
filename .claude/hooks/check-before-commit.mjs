// エージェントがコミットする前に `npm run check` を流し、落ちたらコミットさせない（docs/rules/test.md 3章）。
// .claude/settings.json の PreToolUse が、`git commit` を含みそうなコマンドで呼ぶ。
//
// push の前のフックは本人の push でしか流れないので、通っていないコミットを積むと本人の push で落ちる。
// 終了コード 2 を返すと Claude Code がコミットを止め、標準エラーを Claude に渡す。
//
// **settings.json の `if` は目安でしかない。** 変数や `$()` を含むコマンドでは、`git commit` が無くても呼ばれる
// （Claude Code の文書「Hooks reference」の `if` の表）。そのたびに検査を流すと関係のないコマンドまで待たされ、
// 検査が落ちているあいだは止められるので、ここでもう一度 `git commit` かどうかを見る
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";

const { tool_input } = JSON.parse(readFileSync(0, "utf8"));
const command = tool_input?.command ?? "";
// `git` のあと、区切り（; & | 改行）をまたがずに `commit` が来るか。`git -C dir commit` も拾う
if (!/(^|[\s;&|(])git\s(?:[^;&|\n]*\s)?commit(?=\s|$)/.test(command)) process.exit(0);

const run = spawnSync("sh", ["scripts/check-one-at-a-time.sh"], {
  cwd: process.env.CLAUDE_PROJECT_DIR,
  encoding: "utf8",
});
if (run.status !== 0) {
  const out = `${run.stdout}${run.stderr}`.trimEnd().split("\n").slice(-60).join("\n");
  console.error(`${out}\n\nnpm run check で落ちたので、コミットを止めました。直してからコミットしてください。`);
  process.exit(2);
}
