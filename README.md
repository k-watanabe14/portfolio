<p align="center">
  <img src=".github/hero.svg" width="100%" alt="端末の絵。npm run check の7つの検査が通り、kazumawatanabe.com の事例（需要予測・発注量推奨・読書会のアプリ）が開き、コミットから公開までの流れが並ぶ">
</p>

# kazumawatanabe.com

渡部和馬のポートフォリオサイト。AI コンサルティング・開発の事例とプロフィールを、日本語と英語で載せている。日本語が原本。

[サイトを開く](https://kazumawatanabe.com/ja) · [English](https://kazumawatanabe.com/en) · [お問い合わせ](https://kazumawatanabe.com/ja/contact)

## サイトの中身

| ページ | 中身 |
|---|---|
| トップ | 頼めること（コンサルティング・開発）と、事例の入口 |
| 事例 | 手がけた仕事。分野で絞り込める |
| プロフィール | 経歴と、仕事の外のこと |
| お問い合わせ | フォームから相談を送れる |

## 作り

| | |
|---|---|
| 画面 | Next.js（App Router）・React・TypeScript・CSS Modules |
| 日本語の改行 | BudouX で、文節の切れ目で折り返す |
| 公開 | Vercel |
| 検査 | Vitest・Playwright・axe-core・ESLint・Stylelint・Prettier |

Claude Code と一緒に作っている。エージェントが読む決まりは [CLAUDE.md](CLAUDE.md) から引ける。

## 動かし方

Node.js 24 が要る。

```sh
npm install
npm run dev      # http://localhost:3000/ja
npm run check    # 型・lint・整形・画像・単体テスト・ビルド・E2E
```

## 読む先

| | |
|---|---|
| 何のためのサイトか | [design.md](docs/rules/design.md) の「目的」 |
| 手を動かす前に読む決まり | [CLAUDE.md](CLAUDE.md) |
| 文書の地図 | [docs/README.md](docs/README.md) |
| タスク | [Issues](https://github.com/k-watanabe14/portfolio/issues) |
