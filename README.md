# kazumawatanabe.com

[kazumawatanabe.com](https://kazumawatanabe.com/ja) のソースコード。渡部和馬のポートフォリオサイトで、事例とプロフィールを日本語と英語で載せている。日本語が原本。

Next.js（App Router）· React · TypeScript · CSS Modules · Vercel

## 事例のデモ

事例のページには、ブラウザの中で動くデモを置いている。デモのデータは、コードの中で用意したもの。

<table>
<tr>
<td width="50%" valign="top"><a href="https://kazumawatanabe.com/ja/cases/demand-forecasting"><img src="public/images/cases/demo/demand-forecasting-ja.jpg" alt="需要予測のデモ画面。店舗と商品ごとの7日分の予測が表と線で並ぶ"></a><br><sub><a href="https://kazumawatanabe.com/ja/cases/demand-forecasting">需要予測</a> · <code>demo/forecast.tsx</code></sub></td>
<td width="50%" valign="top"><a href="https://kazumawatanabe.com/ja/cases/generative-ai"><img src="public/images/cases/demo/generative-ai-ja.jpg" alt="社内用チャットボットのデモ画面。質問への答えと、根拠にした規程の条文が並ぶ"></a><br><sub><a href="https://kazumawatanabe.com/ja/cases/generative-ai">社内用チャットボット</a> · <code>demo/chat.tsx</code></sub></td>
</tr>
</table>

- `app/[lang]/_components/demo/`：デモの画面と、そのデータ・計算
- `app/[lang]/_components/case-demo.tsx`：事例ごとにデモを読み分ける。ほかの事例の JS は送らない
- `public/images/cases/demo/`：一覧のカードに使う、デモの静止画（言語ごと）

## 言語

本文は `lib/content/` にある。`ja.ts` が原本で、`en.ts` が英語の版。画面の文字だけでなく、デモの静止画も言語ごとに用意している。

<table>
<tr>
<td width="50%" valign="top"><img src="public/images/cases/demo/shift-optimization-ja.jpg" alt="シフト最適化のデモ画面の日本語の版"><br><sub><code>shift-optimization-ja.jpg</code></sub></td>
<td width="50%" valign="top"><img src="public/images/cases/demo/shift-optimization-en.jpg" alt="シフト最適化のデモ画面の英語の版"><br><sub><code>shift-optimization-en.jpg</code></sub></td>
</tr>
</table>

言語の付いていない道（`/` や `/cases`）は、`proxy.ts` が読む人の言語の版へ飛ばす。

## 中身の地図

```
app/[lang]/        ページ（トップ・事例・プロフィール・お問い合わせ）
lib/content/       本文。ja.ts が原本、en.ts が英語の版
public/images/     事例のデモの静止画・写真
docs/rules/        決まり。エージェントも本人も、手を動かす前に読む
docs/decisions/    決めたことと、その理由
tests/unit/        Vitest
tests/e2e/         Playwright と axe-core
scripts/           画像の位置情報の検査、画面の撮影
.githooks/         コミットと push の前に流す検査
```

## 検査

`npm run check` が、型・lint・整形・画像・単体テスト・ビルド・E2E を順に流す。エージェントのコミットの前、push の前、PR の CI で、同じものが流れる。

画像の検査（`scripts/check-images.mjs`）は、repo に入る画像に位置情報が残っていたら落とす。

## Claude Code と作る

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
