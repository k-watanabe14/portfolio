# 渡部和馬のポートフォリオ（kazumawatanabe.com）

Next.js App Router / MDX / Vercel。

## 手を動かす前に読む

**このサイトが何のためにあるかは
[decisions/0001](docs/decisions/0001-the-site-exists-to-bring-in-contract-work.md) にある。**
目的と優先順はそこだけが持つ。ページを足す前に開く。
**誰が読むかは [decisions/0010](docs/decisions/0010-write-for-the-company-choosing-who-runs-its-ai-work.md) にある。** 言葉を選ぶ前に開く。

**決まりはすべて `docs/rules/` にある。** ここには索引しか置かない。
**同じ規則が2か所にあると、片方だけ直って不整合が起きる。**

各ファイルの先頭に**そこに入るものの判定**が1行で書いてある。迷ったらその判定で決める。

**知りたいことの行き先は [docs/README.md](docs/README.md)。**
**語の意味と、日・英・仏の訳語は [docs/glossary.md](docs/glossary.md)。** 画面の文言もここに合わせる。

| | 中身 |
|---|---|
| [workflow.md](docs/rules/workflow.md) | **進め方。** 着手してよい合図、測ってから直す、報告の仕方、コミットとブランチ |
| [content.md](docs/rules/content.md) | **公開してよいもの。** サイトにも、repo のファイル・コミット・Issue・PR にも効く。私的なこと、仕事の実績、他人、経歴の事実、書き方。**間違えると取り返せない** |
| [languages.md](docs/rules/languages.md) | **言語。** 原本の言語、書き直し方、そろえる範囲 |
| [design.md](docs/rules/design.md) | **決め方。** ベースは一般論、多数派を正解にしない、概念を増やす条件、打ち手の出し方、具体で信頼を得て AI が作ったように見せない |
| [words.md](docs/rules/words.md) | **UIの言葉。** ナビ・ボタン・リンク・ラベル。本文は対象外 |
| [screen.md](docs/rules/screen.md) | **画面。** 検索エンジン、読みやすさ、言語の切り替え |
| [test.md](docs/rules/test.md) | **検査。** 何を止めるか、どこで止めるか |
| [docs.md](docs/rules/docs.md) | **文書。** どこに何を書くか、いつ直すか。**エージェントの「記憶」には書かない** |

**content.md は毎回読み込む。** 間違えると取り返せないので、開くかどうかを任せない。

@docs/rules/content.md

## 繰り返す作業

| | |
|---|---|
| **検査** | `npm run check`。**コミットの前に自動で流れ、落ちたらコミットできない。** push の前と、PR の CI でも同じものが流れる（[test.md](docs/rules/test.md) 3章） |
| **画面を確かめる** | `.claude/skills/screens/`。全言語をスマホと PC の幅で撮って見る。ページ・見た目・UI の言葉を変えたら、報告の前に（[workflow.md](docs/rules/workflow.md) 2章） |
| **コミット** | `develop` にコミットするまで。**push しない。** 本人がまとめて push する（[workflow.md](docs/rules/workflow.md) 4章） |
| **タスクを見る・進める** | `gh issue list`。設計の論点と進め方は親の Issue（#19）、手をつける順番は Project「portfolio」（`gh project item-list 4 --owner k-watanabe14`）にある |
| **何かを書く**（サイトの本文、repo のファイル、コミット、Issue、PR、コメント） | **すべて公開される。** 書く前に [content.md](docs/rules/content.md) を読み、出す前に公開のページとして読み直す |
| **公開する** | `develop` → `main` の PR を立てる。**マージは本人**（[workflow.md](docs/rules/workflow.md) 4章） |

@AGENTS.md
