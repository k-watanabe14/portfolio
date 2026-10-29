# 0006. Cache Components を使わない

- **状態**：採用（2026-10-29）
- **置き換え先**：—

## 背景

Next.js 16.4.3 の `create-next-app` は、`cacheComponents: true` と `partialPrefetching: true` を
既定で入れる。

このサイトは全ページを静的に作る（[0002](./0002-pages-are-static-and-there-is-no-database.md)）。
取りに行くデータも、要求ごとに変わる中身も無い。

入れたまま器を作ったところ、一覧に無い言語（`/fr`）と、言語の段に当たる URL（`/xyz`）の 404 が、
**中身の無いエラーの殻**（`<html id="__next_error__">`、`body` が空）で返った（2026-10-29 実測）。
Cache Components の下では `dynamicParams = false` が使えず、未知の言語をページの側で
`notFound()` にするしかないが、根の layout が `[lang]` の下にあるとそれが描けなかった。

## 決定

- **`cacheComponents` と `partialPrefetching` を入れない**
- 言語は `generateStaticParams` で作り、`dynamicParams = false` で一覧に無い言語を 404 にする
- 404 は `app/global-not-found.tsx` が出す（`experimental.globalNotFound`）

## 代償

- Next.js の次の大きな版で両方が常にオンになり、設定が消える予定である
  （同梱の文書 `cacheComponents.md`、2026-10-29 に確認）。そのときにこの 404 をもう一度確かめる
- `global-not-found` は experimental のまま使っている
- ひな形の既定から外れるので、Next.js の新しい文書の例がそのまま当てはまらないことがある

## 検討して採らなかった案

| 案 | 採らなかった理由 |
|---|---|
| Cache Components を入れたまま、`proxy.ts` で未知の言語を弾く | `matcher` は定数でなければならず、言語の一覧を2か所に持つことになる |
| `/fr` が空の 404 で返るのを受け入れる | 中身の無いページを人に見せることになる |
