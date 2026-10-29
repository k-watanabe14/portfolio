# 0008. エージェントは develop にコミットするまで。push とマージは本人がまとめて行う

- **状態**：採用（2026-10-29）
- **置き換え先**：—

[0004](./0004-push-to-develop-and-the-owner-merges-to-main.md) を置き換える。
変わったのは、エージェントが `develop` に push しなくなったことだけで、ほかは 0004 と同じ。

## 背景

開発は生成AIのエージェントで進める。kazumawatanabe.com に出るものは、本人が見てから出したい。

**`develop` に push するたびに、Vercel がプレビューを組み直す。** エージェントが1手ごとに
push すると、そのぶんだけビルドが走る。ビルドの費用を抑えるため、push は本人がまとめて行う
（オーナーの指示、2026-10-29）。

## 決定

- ブランチは `main` と `develop` の2本。**既定のブランチは `main`**
- **`main` が本番、`develop` がプレビュー**（Vercel）
- **エージェントは `develop` にコミットするまで。push はしない。** 作業ごとの枝も PR も作らない
- **`develop` への push は本人がまとめて行う**
- **公開は `develop` → `main` の PR。** 本人が `develop` のプレビューを見てマージする。
  **エージェントはマージしない**
- **マージは merge commit のみ。** squash も rebase もしない
- **CI は PR のときと、`main` に push したときに流す。** `develop` への push では流さない
- **`main` は保護する。** PR を必須にし、CI が緑であることをマージの条件にする

手順は [workflow.md](../rules/workflow.md) 4章、検査の置き方は [test.md](../rules/test.md)。

## 代償

- エージェントのコミットは、本人が push するまで手元にしか無い。プレビューにも GitHub にも出ず、
  別の端末やクラウドのセッションからは見えない。作業ツリーが壊れれば失われる
- push の前の検査は、本人の push のときに流れる。エージェントは、コミットの前に自分で流す
- `develop` への push は CI が見ない。PR を開くまで、壊れたものが `develop` に残りうる。
  受け皿は手元の検査と、Vercel のプレビューのビルド
- `develop` が1本なので、2つの作業を並べると混ざる。コミットの仕方で防ぐ（workflow.md 4章）
- merge commit なので、`main` の履歴は細かいコミットで長くなる
- 公開は本人がマージするまで止まる

## 検討して採らなかった案

| 案 | 採らなかった理由 |
|---|---|
| エージェントが `develop` に1手ごとに push する（0004） | push のたびに Vercel のビルドが走る |
| `develop` のプレビューを止める（`git.deploymentEnabled`） | 本人がマージの前にプレビューを見られなくなる |
| 作業ごとに枝を切り、`develop` へも PR を出す | エージェントの1手ごとに本人の確認が要る |
| squash でマージする | `develop` と `main` の履歴が分かれ、次の PR に、すでに入れた変更がもう一度差分として出る |
| `develop` への push でも CI を流す | PR が開いているあいだ、push のたびに push と pull_request の両方が走り、同じコミットを2度検査する（BookAndTraveler で起きた） |
