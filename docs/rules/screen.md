# 画面

**ここに入るのは、公開サイトとしてのページの形の決まり。どのページにも効く。**
言葉は [words.md](./words.md)、言語の書き分けは [languages.md](./languages.md) にある。

## 1. 検索エンジンに、ページごとに正しく伝える

**全ページに、そのページだけの title と description を持たせる。** 言語ごとに書く。
共有されたときの見え方（OGP の画像・題・説明）も同じ。

**言語ごとの版を、互いに指し合う。** Google Search Central は
「Each language version must list itself as well as all other language versions」
「If two pages don't both point to each other, the tags will be ignored」と書いている
（[Tell Google about localized versions of your page](https://developers.google.com/search/docs/specialty/international/localized-versions)）。

| | |
|---|---|
| hreflang | **自分自身を含め、そのページの全言語の版を挙げる** |
| x-default | どの言語にも当たらない人の行き先を1つ置く |
| canonical | 各言語の版は、自分自身を指す |
| sitemap | 全ページ・全言語を載せる |

**記事のように1言語しか無いページは、ある版だけを挙げる。** 無い版を指さない。

## 2. 言語の切り替え

**言語を推測して、自動で別の言語へ飛ばさない。** Google Search Central は
「Avoid automatically redirecting users from one language version of a site to a different
language version of a site」と書き、理由を、人にも検索エンジンにも全部の版が
見えなくなるからとしている
（[Managing multi-regional and multilingual sites](https://developers.google.com/search/docs/specialty/international/managing-multi-regional-sites)）。
**選ぶのは読む人。** 全ページに、ほかの言語の版へのリンクを置く。

**例外は `/` だけ。** どの言語の版でもない入口なので、ブラウザの言語設定で各言語のトップへ送る。
Google Search Central も、x-default の例に「auto-redirecting home pages」を挙げている
（[0005](../decisions/0005-the-root-sends-visitors-by-browser-language.md)）。

**飛び先は、同じページのほかの言語の版。** トップへ戻さない。
その言語の版が無いページ（1言語の記事）では、その言語を出さない。

**言語の名前は、その言語で書く。** 「Japanese」ではなく「日本語」。
W3C は「Translate the menu options into the target language」と書いている
（[Using language selectors](https://www.w3.org/International/questions/qa-navigation-select)）。
読めない言語の中から自分の言語を探すことになるため。

**旗を使わない。** 旗は国を指し、言語を指さない。英語を話す国は1つではない。

言語の切り替えは、全ページのフッターに置く。ヘッダーに置くと、メニューの1つに見える（[0062](../decisions/0062-a-sticky-header-with-a-contact-button-and-the-language-link-in-the-footer.md)）。

## 3. 読みやすさ

**本文が中身なので、読む面の形を先に決める。**

| | 下限 | 根拠 |
|---|---|---|
| 文字と地の対比 | 4.5:1（大きな文字は 3:1） | WCAG 2.2 SC 1.4.3（AA） |
| ページの言語 | `html` の `lang` を、そのページの言語にする | WCAG 2.2 SC 3.1.1（A） |
| 別の言語の語句 | その部分に `lang` を付ける（言語の切り替えの「français」など） | WCAG 2.2 SC 3.1.2（AA） |
| 画像 | 中身を伝える画像には代替テキストを書く。飾りは空にする | WCAG 2.2 SC 1.1.1（A） |

**本文の行の長さと行間は、WCAG 2.2 SC 1.4.8 を目安にする。**
1行は欧文で80字、日本語のような全角の文字で40字まで。行間は1.5倍以上。
**こちらは AAA で、満たす義務は無い。** 外すときは理由を書く。

## 4. 見た目

**見た目は好みで決めない。目的（[0001](../decisions/0001-the-site-exists-to-bring-in-contract-work.md)）に合うかで決める。**
良し悪しを決めるのは訪問者で、本人ではない。
好みは、目的に合う案が複数あるときの決め手と、「営業でこの URL を渡したくない」という拒否権にだけ使う。

**見た目は、すっきりさせる。差は中身でつける。** ウェブサイトの見た目の評価は最初の50ミリ秒で決まり始め、複雑さが低く、その種類のサイトとして典型的なものほど好まれた（Tuch ほか、International Journal of Human-Computer Studies、2012）。差は、読み手が選ぶときに見るところ（事例・料金の出し方）でつける（[design.md](./design.md) 1章）。

**ただし、AI が作るものの平均には寄せない。** この調べは生成 AI が広まる前のもので、いまは「典型的な見た目」が、AI の作る見た目と重なる。
本人は、それを見れば AI が作ったと分かり、多くのサイトに紛れるとしている（本人の見方、2026-10-30）。
使わない型は [design.md](./design.md) 4章にある。

決まった手本のサイトは置かない。本人が挙げたサイトは参考で、その通りには作らない（本人の判断、2026-12-11。[0061](../decisions/0061-no-model-site-and-headings-run-horizontally.md)）。画面の作りは、いまのサイトとアプリの定石に沿い、沿う先を名指しする（[0052](../decisions/0052-the-model-site-sets-the-direction-and-the-ui-follows-current-practice.md)）。
最初の画面の並べ方は、本人が出した例（codingnepalweb.com の「Build a Responsive Portfolio Website」）に沿う。
最初の画面の並べ方は [0037](../decisions/0037-the-first-screen-puts-text-left-and-a-round-photo-right.md)、
ロゴ・ファビコン・共有されたときの画像は [0038](../decisions/0038-make-the-logo-favicon-and-share-image-from-my-name-and-photo.md) にある。

| 決まり | 理由 |
|---|---|
| **最初の画面には、本人の写真を1枚、控えめな大きさで置く**（[0041](../decisions/0041-keep-the-photo-on-the-first-screen-small.md)）。飾り（カード・帯・数字の並び・手順・傾けた重ね・影）を足さない。その下に続く事例の並びは、中身の並びであって飾りではない（[0035](../decisions/0035-the-order-on-each-page.md)） | 実在の人の写真はよく見られ、素材写真は無視される。狙いは「顔の見えない組織に、実在の人を結びつけること」（Nielsen「Photos as Web Content」NN/g、2010）。**主役が無く飾りの多い画面は、いかにも生成AIが作ったものに見える**（3回作って3回とも本人に外された、2026-10-29） |
| **最初の画面で、何をする人かを伝える。** 小さな見出しに役割を主役から順に、大きく名前、その下に2〜3行 | 利用者は10〜20秒でページを離れることが多い。「数分の注意を得るには、10秒以内に価値の提案をはっきり伝えなければならない」（Nielsen「How Long Do Users Stay on Web Pages?」NN/g、2011） |
| **次の一手は2つだけ。** 相談する（主）と、事例を見る | 相談は目的の1（[0001](../decisions/0001-the-site-exists-to-bring-in-contract-work.md)）。事例は、買い手が相手を選ぶ基準の1位（関係する経験と専門性、Hinge Research Institute「Inside the Buyer's Brain」）を示す。経歴の要点は、最初の画面の確かめられる事実で伝える（0035）（本人の判断、2026-10-30） |
| **灰色の地に白い帯、細い書体、縦書きの見出しと英字のラベル** | 0039 で手本に合わせたもの。0052 で手本をなぞるのはやめたので、そのページに手を入れるときに見直す |

### 目的に合うかは、5秒テストで確かめる

**本人は判定に向かない。** 中身を知っているので、言い切れていなくても読めてしまう。
依頼する側に近い人に、最初の画面を5秒だけ見せ、次を答えてもらう。

1. 何をする人ですか
2. 何を頼めそうですか
3. 次に何をしますか

5秒テストは、伝えたいことや価値の提案が伝わるかを見るのに向く（Lyssna「Five Second Testing Guide」）。
**5秒だと先に言わない。** 身構えて細部を覚えようとし、素の第一印象が取れなくなる
（Megan Chan「Testing Visual Design: A Comprehensive Guide」NN/g、2024）。
1と2を外す人が多い案は、目的に合っていない。
