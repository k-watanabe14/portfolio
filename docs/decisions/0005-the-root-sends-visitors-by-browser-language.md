# 0005. `/` だけは、ブラウザの言語設定で各言語のトップへ送る

- **状態**：採用（2026-10-29）
- **置き換え先**：—

## 背景

URL の先頭に言語を置く（[0003](./0003-start-with-japanese-and-english-add-french-later.md)）ので、
`/` はどの言語の版でもない。それでも名刺やプロフィールに書くのは `kazumawatanabe.com` であり、
いちばん多く踏まれる入口になる。

Google Search Central は、言語の版から別の言語の版へ自動で飛ばすことを避けるよう書く一方、
どの言語にも当たらない人の行き先（x-default）の例として「language/country selectors」と
「auto-redirecting home pages」を挙げている
（[Tell Google about localized versions of your page](https://developers.google.com/search/docs/specialty/international/localized-versions)、2026-10-29 に確認）。

## 決定

- **`/` だけ、Accept-Language を見て各言語のトップへ一時的に送る**（307）。`proxy.ts` を `/` にだけ効かせる
- **日本語を好む人は `/ja`、それ以外は `/en`。** フランス語を好む人も、日本語より英語のほうが読める見込みが高い
- **言語の版どうしのあいだでは飛ばさない。** `/ja` を開いた人は、設定が英語でも `/ja` を見る
- **x-default は、トップでは `/`、ほかのページでは `/en` の版**

送り先の決め方は `lib/languages.ts` の `pickLanguage` と `fallback`。

## 代償

- `/` は静的なページではなく、開くたびに関数が1回動く
- 共有された `kazumawatanabe.com` のリンクは、開く人によって違う言語に着く
- 日本語の設定の人に英語の版を見せたいときは、`/en` を直接渡す必要がある

## 検討して採らなかった案

| 案 | 採らなかった理由 |
|---|---|
| `/` はいつも `/ja` へ送る | 英語の人が、最初に読めないページを見る。依頼につなぐ入口（[0001](./0001-the-site-exists-to-bring-in-contract-work.md)）で1人を落とす |
| `/` を言語を選ぶページにする | どの人にも1手増える。入口で手間を足さない |
| 言語の版どうしでも、設定に合わせて飛ばす | 人も検索エンジンも、ほかの言語の版を見られなくなる（Google Search Central） |
