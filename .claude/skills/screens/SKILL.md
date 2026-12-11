---
name: screens
description: このサイト（Next.js）の開発サーバーを立て、全言語のページをスマホと PC の幅で撮って見る。ページ・見た目・UI の言葉を変えたあと、報告の前に使う。/run や /verify でこのサイトを動かすときも、この手順に従う。
---

# 画面を撮って見る

型・lint・ビルドは画面を開かない。見た目と、言語ごとの版の並びは、撮って見るまで分からない
（[workflow.md](../../../docs/rules/workflow.md) 2章）。

## 1. 開発サーバーを立てる

**ポートは 3200。** 3000 は、ほかの repo の開発サーバーが使っていることがある。
3200 で動いていればそれを使い、無ければバックグラウンドで立てる。

```
lsof -ti:3200 -sTCP:LISTEN || npx next dev -p 3200
```

立ったかは、応答が返るまで待って確かめる。最初の表示は、Next がページをその場で組むので10秒ほどかかる。

```
until curl -sf -o /dev/null http://localhost:3200/ja; do sleep 1; done
```

変えたものが画面に出ないとき（CSS が古いまま返る、など）は、本人に聞かずに止めて立て直す（本人の指示、2026-12-11）。

## 2. 撮る

```
npm run screens -- http://localhost:3200           各言語のトップ
npm run screens -- http://localhost:3200 /works    変えたページ（言語より後ろの道）
```

`.screens/` に、言語ごと・幅ごと（phone 390px、desktop 1280px）の画像ができる。
開けなかったページと、ブラウザの中のエラーがあれば落ちる。
ブラウザが無いと言われたら `npx playwright install chromium` を流す。

## 3. 見る

**撮った画像を、全部 Read で開いて見る。** 撮っただけでは確かめたことにならない。

- 白いだけの画面、崩れ、はみ出し、文字の重なり
- 言語ごとに、事実（期間・数字・役割・作品名）が食い違っていないか（[languages.md](../../../docs/rules/languages.md) 2章）
- 画面の決まり（[screen.md](../../../docs/rules/screen.md)）に合っているか

左下の丸い「N」は開発サーバーの印で、公開するサイトには出ない。

## 4. 報告する

見た画像のパスと、気づいたことを書く。見ていない言語や幅は「未確認」と書く。
**画像を Issue や PR に貼ると公開される。** 他人の実名や鍵が写っていないかを見る
（[content.md](../../../docs/rules/content.md) 4章）。

## 5. 止める

自分で立てたサーバーだけを止める。

```
lsof -ti:3200 -sTCP:LISTEN | xargs kill
```
