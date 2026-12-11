// 伏せる語が、公開されるものに入っていないかを見る（docs/rules/content.md 3章、docs/rules/test.md 2章）。
//
// **一覧は repo の外に置く**（~/.config/portfolio/hidden-words.txt）。一覧そのものが伏せる情報なので、
// repo の中に置くと、.gitignore を外した1回で一緒に公開される。
// 1行に1語。`#` で始まる行と空の行は読まない。大文字と小文字、全角と半角は区別しない。
// **一覧が無ければ落とす。** 黙って通すと、照合していないことに誰も気づかない。伏せる語が無いなら空のファイルを置く
//
//   node scripts/check-hidden-words.mjs --staged          コミットに入る差分（.githooks/pre-commit）
//   node scripts/check-hidden-words.mjs --message <file>  コミットのメッセージ（.githooks/commit-msg）
//   node scripts/check-hidden-words.mjs --claude-hook     エージェントが gh で出す本文（.claude/settings.json）
//
// 照合で見えるのは語そのものだけ。組み合わせで相手が分かる書き方は見えないので、
// repo を公開する前に、まとめて読み直す（docs/decisions/0022）
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { homedir } from "node:os";
import { resolve } from "node:path";

const listPath = resolve(homedir(), ".config/portfolio/hidden-words.txt");
const [mode, arg] = process.argv.slice(2);
// Claude Code の hook は終了コード 2 で止まる。git のフックは 0 以外で止まる
const failCode = mode === "--claude-hook" ? 2 : 1;

// **settings.json の `if` は目安でしかなく、gh を打たないコマンドでも呼ばれる**（変数や `$()` を含むとき）。
// gh を打つときだけ見る。先に見ないと、一覧が無いだけで関係のないコマンドまで止まる
const hookInput = mode === "--claude-hook" ? JSON.parse(readFileSync(0, "utf8")) : null;
if (hookInput && !/(^|[\s;&|(])gh\s/.test(hookInput.tool_input?.command ?? "")) process.exit(0);

if (!existsSync(listPath)) {
  fail(
    `伏せる語の一覧がありません: ${listPath}\n` +
      "作ってから、もう一度。伏せる語が無いなら、空のファイルを置く（docs/rules/test.md 2章）",
  );
}
const normalize = (s) => s.normalize("NFKC").toLowerCase();
const words = readFileSync(listPath, "utf8")
  .split("\n")
  .map((line) => line.trim())
  .filter((line) => line !== "" && !line.startsWith("#"));

if (words.length === 0) {
  console.error(`伏せる語が1つも書かれていません（${listPath}）。照合は何も止めていません`);
  process.exit(0);
}

// 見る文と、見つかったときにどこと伝えるか
const targets =
  mode === "--staged"
    ? staged()
    : mode === "--message"
      ? [{ where: "コミットのメッセージ", text: message(arg) }]
      : mode === "--claude-hook"
        ? claudeHook()
        : fail(`使い方: --staged | --message <file> | --claude-hook（受け取ったもの: ${mode}）`);

const hits = [];
for (const { where, text } of targets) {
  const haystack = normalize(text);
  for (const word of words) {
    if (haystack.includes(normalize(word))) hits.push(`  「${word}」: ${where}`);
  }
}
if (hits.length > 0) {
  fail(`伏せる語が入っています（docs/rules/content.md 3章）。消すか、本人に聞く。\n${hits.join("\n")}`);
}

function fail(text) {
  console.error(text);
  process.exit(failCode);
}

// コミットに入る差分のうち、足す行とファイルの名前。
// `git commit -- <path>` のときは git が仮の index を渡すので、入るものだけが見える。
// **npm が書き出す package-lock.json は見ない。** ハッシュ値（integrity）がランダムな英数字なので、
// 短い語が偶然入る（2026-10-29、3文字の語が2か所で当たった）。人が文章を書く場所ではない
function staged() {
  const git = (...args) => execFileSync("git", args, { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  const targets = [{ where: "ファイルの名前", text: git("diff", "--cached", "--name-only") }];
  let file = "";
  let lines = [];
  const flush = () => file && targets.push({ where: file, text: lines.join("\n") });
  const diff = git("diff", "--cached", "--no-color", "--no-ext-diff", "-U0", "--", ".", ":(exclude)package-lock.json");
  for (const line of diff.split("\n")) {
    if (line.startsWith("+++ ")) {
      flush();
      file = line.slice(4).replace(/^b\//, "");
      lines = [];
    } else if (line.startsWith("+")) {
      lines.push(line.slice(1));
    }
  }
  flush();
  return targets;
}

// コミットのメッセージ。git が足す `#` の行（変えたファイルの一覧など）は除く
function message(file) {
  return readFileSync(file, "utf8")
    .split("\n")
    .filter((line) => !line.startsWith("#"))
    .join("\n");
}

// Claude Code の PreToolUse が渡す JSON から、コマンドの文と、`--body-file`・`-F` で渡すファイルの中身
function claudeHook() {
  const command = hookInput.tool_input?.command ?? "";
  const targets = [{ where: "コマンド", text: command }];
  for (const m of command.matchAll(/(?:--body-file|-F)[=\s]+(?:"([^"]+)"|'([^']+)'|(\S+))/g)) {
    const path = resolve(hookInput.cwd ?? process.cwd(), m[1] ?? m[2] ?? m[3]);
    if (existsSync(path)) targets.push({ where: path, text: readFileSync(path, "utf8") });
  }
  return targets;
}
