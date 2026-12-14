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
| ページの中のリンクの行き先が無い | **型で落ちる**（`typedRoutes`）。言語の段は型が見ないので、リンクの言語は `Language` 型の値から組み、手で書かない |
| 本文（MDX）の中のリンクの行き先が無い | 型は本文を読まない。**ビルドのときに行き先を確かめる** |
| 型・lint・書式・ビルドが通らない | `npm run check`。書式は Prettier で、`npm run format` で直す |
| 公開する画像に位置情報が残っている（[content.md](./content.md) 2章） | `npm run check`（`scripts/check-images.mjs`）。**中を確かめられない形式**（HEIC・AVIF など）も落とす。repo に入る画像はすべて見る |
| CSS の値を、色・角の丸み・文字の大きさ・画面の幅の段階の決まりの外から選んだ | `npm run lint` の stylelint（`stylelint.config.mjs`）。値の大小を比べるもの（文字を 0.875rem より小さくしない）は `tests/unit/css.test.ts` |
| 伏せる語（[content.md](./content.md) 3章）が、コミットか、エージェントが `gh` で出す本文に入っている | 一覧と照合する。**一覧は repo の外**に置き、本人が書く。書くのは、公開してはいけない語だけ |
| 組み合わせで相手が分かる書き方 | **照合では見えない。** repo を公開する前に、それまでに書いたもの（Issue・PR・コメント・コミット・ファイル）をまとめて読み直す（[0022](../decisions/0022-review-everything-once-before-the-repository-opens.md)）。公開したあとも、書き込むたびには止めない（[0023](../decisions/0023-keep-writing-without-asking-after-the-repository-opens.md)） |
| 仮の値の印「［本人に聞く：…］」が残ったまま公開される（[content.md](./content.md) 5章） | `main` への PR と push の CI だけで落とす（`tests/unit/content.test.ts`）。`develop` では、本人に見せるために残してよい |
| ふるまいの仕様が崩れた | テスト（`tests/`）。`npm run check` が流す |
| WCAG 2.2 AA のうち、自動で確かめられる項目（文字の対比、ラベル、言語の宣言など） | axe（`tests/e2e/accessibility.spec.ts`） |
| 外のサイトへのリンクが切れた | **門に入れない**（下） |

**外のサイトへのリンクは、マージの条件にしない。** 相手の都合で落ちる検査は、赤いのが普通になり、誰も見なくなる。
外へのリンクが増えたら、門とは別に定期で流す。

## 3. どこで止めるか

| | 流すもの |
|---|---|
| エージェントのコミットの前（`.githooks/pre-commit`。Claude Code が渡す `CLAUDECODE` で見分ける） | `npm run check` |
| `git push` の前（`.githooks/pre-push`） | 同じもの |
| GitHub Actions（PR と、`main` への push） | 同じもの |

**中身は1つにする。** 手元と CI で別の決まりを持たない。

手元では、コミットする中身だけを取り出して流す（`scripts/check-snapshot.sh`）。作業ツリーで流すと、
ほかのセッションの書きかけの変更が混ざる。一度通った中身は、push の前にもう一度は流さない。

**マージの門は CI。** `main` は CI が緑でないとマージできない
（[0008](../decisions/0008-agents-commit-and-the-owner-pushes.md)）。

**急ぐときは `git push --no-verify` で手元を飛ばせる。** 飛ばしても、PR で CI が流れる。
