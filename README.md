# kazumawatanabe.com

[kazumawatanabe.com](https://kazumawatanabe.com/ja) のソースコード。渡部和馬のポートフォリオサイトで、事例とプロフィールを日本語と英語で載せている。日本語が原本。

Next.js（App Router）· React · TypeScript · CSS Modules · Vercel

## 中身の地図

```
app/[lang]/        ページ（トップ・事例・プロフィール・お問い合わせ）
lib/content/       本文。ja.ts が原本、en.ts が英語の版
public/images/     事例のデモの静止画・写真
docs/rules/        決まり。エージェントも本人も、手を動かす前に読む
docs/decisions/    決めたことと、その理由
tests/             Vitest、Playwright と axe-core
scripts/           画像の位置情報の検査、画面の撮影
.githooks/         コミットと push の前に流す検査
```

### `app/[lang]/_components/demo/`

<a href="https://kazumawatanabe.com/ja/cases/generative-ai"><img src="public/images/cases/demo/generative-ai-ja.jpg" align="right" width="48%" alt="社内用チャットボットのデモ画面。質問への答えと、根拠にした規程の条文が並ぶ"></a>

事例のページで、ブラウザの中で動くデモ。1件に1つのファイルがある（`forecast.tsx`、`chat.tsx` など）。

デモのデータは、コードの中で用意したもの。`case-demo.tsx` が事例ごとにデモを読み分け、ほかの事例の JS は送らない。

一覧のカードには、デモの静止画（`public/images/cases/demo/`）を使う。

<br clear="right">

### `.githooks/` と `scripts/`

`npm run check` が、型・lint・整形・画像・単体テスト・ビルド・E2E を順に流す。エージェントのコミットの前、push の前、PR の CI で、同じものが流れる。

画像の検査（`scripts/check-images.mjs`）は、repo に入る画像に位置情報が残っていたら落とす。

### `docs/rules/`

Claude Code と一緒に作っている。エージェントが読む決まりは [CLAUDE.md](CLAUDE.md) から引ける。決まりの本体は [docs/rules/](docs/rules/) にあり、CLAUDE.md には索引だけを置く。

## 動かし方

Node.js 24 が要る。

```sh
npm install
npm run dev      # http://localhost:3000/ja
npm run check    # 型・lint・整形・画像・単体テスト・ビルド・E2E
```

## 読む先

| 知りたいこと | 読む先 |
|---|---|
| 何のためのサイトか | [design.md](docs/rules/design.md) の「目的」 |
| 手を動かす前に読む決まり | [CLAUDE.md](CLAUDE.md) |
| 文書の地図 | [docs/README.md](docs/README.md) |
| タスク | [Issues](https://github.com/k-watanabe14/portfolio/issues) |
