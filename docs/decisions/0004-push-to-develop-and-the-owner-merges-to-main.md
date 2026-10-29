# 0004. エージェントは develop に直接 push し、main へは本人が PR をマージする

- **状態**：置き換え済み（2026-10-29）
- **置き換え先**：[0008](./0008-agents-commit-and-the-owner-pushes.md)

## 背景

開発は生成AIのエージェントで進める。手を動かすたびに PR を立てると、
本人の確認が細切れになる。一方で、kazumawatanabe.com に出るものは、本人が見てから出したい。

## 決定

- **ブランチは `main` と `develop` の2本。既定のブランチは `main`**
- **`main` が本番、`develop` がプレビュー**（Vercel）
- **エージェントは `develop` に直接 push する。** 作業ごとの枝も PR も作らない
- **公開は `develop` → `main` の PR。** 本人が `develop` のプレビューを見てマージする。
  **エージェントはマージしない**
- **マージは merge commit のみ。** squash も rebase もしない
- **CI は PR のときと、`main` に push したときに流す。** `develop` への push では流さない
- **`main` は保護する。** PR を必須にし、CI が緑であることをマージの条件にする

手順は [workflow.md](../rules/workflow.md) 4章、検査の置き方は [test.md](../rules/test.md)。

## 代償

- `develop` への push は CI が見ない。PR を開くまで、壊れたものが `develop` に残りうる。
  受け皿は手元の検査と、Vercel のプレビューのビルド
- `develop` が1本なので、2つの作業を並べると混ざる。コミットの仕方で防ぐ（workflow.md 4章）
- merge commit なので、`main` の履歴は細かいコミットで長くなる
- 公開は本人がマージするまで止まる

## 検討して採らなかった案

| 案 | 採らなかった理由 |
|---|---|
| 作業ごとに枝を切り、`develop` へも PR を出す | エージェントの1手ごとに本人の確認が要る |
| squash でマージする | `develop` と `main` の履歴が分かれ、次の PR に、すでに入れた変更がもう一度差分として出る |
| `develop` への push でも CI を流す | PR が開いているあいだ、push のたびに push と pull_request の両方が走り、同じコミットを2度検査する（BookAndTraveler で起きた） |
