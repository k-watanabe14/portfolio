# 0063. 事例のカードの写真は、CC0 の素材の写真から、エージェントが選ぶ

- **状態**：採用（2026-12-11）。写真の組は 0064 が置き換え（2026-12-11）
- **置き換え先**：[0064](./0064-case-cards-sit-on-the-light-ground-and-show-the-work-itself.md)（写真の組）

この決定は、[design.md](../rules/design.md) 4章の「ストック写真は使わない」に、事例のカードの写真だけの例外を置く。

## 背景

事例のページを、暗い地に写真つきのカードを並べる形にした（[0060](./0060-show-cases-as-dark-cards-with-a-picture-period-and-role.md)）。写真があったのは2件だけだった。
本人は、残りの写真をエージェントが探すよう指示した（2026-12-11）。

Unsplash は、ブラウザの自動操作を止めている。エージェントはそれを回り込まず、自動の検索を認めている Openverse（Creative Commons の画像の検索 API）で探した。

## 決定

- 写真は、作者名の表示が要らないもの（CC0）だけから選ぶ
- 人の顔が分からない、会社名・ロゴ・看板が読めない写真にする。どのお客さんの案件か推し量られないようにする
- 案件の現場そのものではなく、仕事の場面が伝わる写真にする
- ファイルの中の情報（EXIF）は消して置く

| 事例 | ファイル | 配布元 | ライセンス | ページ |
|---|---|---|---|---|
| 店舗ごと商品ごとの売上予測 | `public/images/cases/demand-forecasting.jpg` | rawpixel | CC0 | https://www.rawpixel.com/image/6082112/vegetables-supermarket |
| 発注量推奨の本格導入 | `public/images/cases/order-recommendation.jpg` | rawpixel | CC0 | https://www.rawpixel.com/image/5941096/free-public-domain-cc0-photo |
| 大量の文書の自動分類・検索・分析 | `public/images/cases/document-analysis.jpg` | rawpixel | CC0 | https://www.rawpixel.com/image/5922472/photo-image-paper-texture-public-domain |
| 店舗の受付の自動配席 | `public/images/cases/seating.jpg` | rawpixel | CC0 | https://www.rawpixel.com/image/447750/free-photo-image-restaurant-table-dinner-chair |
| シフト最適化 | `public/images/cases/shift-optimization.jpg` | wordpress | CC0 | https://wordpress.org/photos/photo/185684275c/ |
| 帳票画像読み取り | `public/images/cases/document-reading.jpg` | rawpixel | CC0 | https://www.rawpixel.com/image/5963138/free-public-domain-cc0-photo |
| 社内用チャットボット | `public/images/cases/generative-ai.jpg` | stocksnap | CC0 | https://stocksnap.io/photo/analytics-charts-RCFX768X06 |
| 社内データ活用の伴走支援 | `public/images/cases/data-platform.jpg` | rawpixel | CC0 | https://www.rawpixel.com/image/5906639/photo-image-light-desktop-wallpapers-public-domain |

## 代償

- 写真は素材で、案件の実物ではない。カードは事例を見分けるためのもので、詳細のページの図の断り書きで補う
- Openverse から取れた大きさは、多くが長い辺 1,024px。カードには足りるが、幅いっぱいに大きく置くと粗く見える
- 本人が差し替えたい写真は、同じファイル名で置き換えればよい
