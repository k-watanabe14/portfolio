# 検査

**ここに入るのは、何を検査で止めるか・どこで止めるかの決まり。**

## 1. 壊れたら止まる形にする。気をつけて守らない

**「忘れないように気をつける」で守るものは、いつか漏れる。**
決まりが守れているかは、検査が落ちることで知る。

**専用の検査を足す前に、型とビルドで止められないかを見る。** 止められるなら、そちらに寄せる。
検査が増えるほど、手元で流すのが遅くなる。

## 2. 何を止めるか

| 壊れ方 | 止め方 |
|---|---|
| 固定ページが、ある言語だけ欠けている | **型かビルドで落ちる作りにする**（[languages.md](./languages.md) 3章） |
| ページの中のリンクの行き先が無い | **型で落ちる**（`typedRoutes`）。ただし**言語の段は型が見ない**（`/nope` は「言語が nope のトップ」として通る。2026-10-29 実測）。リンクの言語は `Language` 型の値から組み、手で書かない |
| 本文（MDX）の中のリンクの行き先が無い | 型は本文を読まない。**ビルドのときに行き先を確かめる** |
| 型・lint・ビルドが通らない | `npm run check` |
| 公開する画像に位置情報が残っている（[content.md](./content.md) 2章） | `npm run check`（`scripts/check-images.mjs`）。**中を確かめられない形式**（HEIC・AVIF など）も落とす |
| 伏せる語（[content.md](./content.md) 3章）が、コミットか、エージェントが `gh` で出す本文に入っている | 一覧と照合する（`scripts/check-hidden-words.mjs`）。コミットは `.githooks/pre-commit`・`commit-msg`、`gh` は Claude Code の hook が呼ぶ。**一覧は repo の外**（`~/.config/portfolio/hidden-words.txt`）に置き、本人が書く。無ければ落ちる。CI には一覧が無いので流さない |
| 組み合わせで相手が分かる書き方 | **照合では見えない。** repo を公開する前に、それまでに書いたもの（Issue・PR・コメント・コミット・ファイル）をまとめて読み直す（[0022](../decisions/0022-review-everything-once-before-the-repository-opens.md)）。非公開のあいだは、書き込むたびには止めない |
| 外のサイトへのリンクが切れた | **門に入れない**（下） |

**外のサイトへのリンクは、マージの条件にしない。** 相手のサーバーの都合で落ち、
こちらの変更と関係なく赤くなる。**赤いのが普通になると、誰も見なくなる。**
外へのリンクが増えたら、門とは別に定期で流す。

## 3. どこで止めるか

| | 流すもの |
|---|---|
| エージェントのコミットの前（Claude Code の hook。`.claude/settings.json`） | `npm run check` |
| `git push` の前（`.githooks/pre-push`） | 同じもの |
| GitHub Actions（PR と、`main` への push） | 同じもの |

**中身は1つにする。** 手元と CI で別の決まりを持たない。
**手元の2つは、同じ作業コピーの中ではひとつずつ流れる**（`scripts/check-one-at-a-time.sh`）。
同時に走ると、ビルドが `.next` を取り合う。

**マージの門は CI。** `main` は CI が緑でないとマージできない
（[0008](../decisions/0008-agents-commit-and-the-owner-pushes.md)）。
`develop` への push では CI が流れないので、PR を開くまでの受け皿は手元の検査と、
Vercel のプレビューのビルドである。

**急ぐときは `git push --no-verify` で手元を飛ばせる。** 飛ばしても、PR で CI が流れる。
