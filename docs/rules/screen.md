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

**言語の名前は、その言語で書く。** 「French」ではなく「français」。
W3C は「Translate the menu options into the target language」と書いている
（[Using language selectors](https://www.w3.org/International/questions/qa-navigation-select)）。
読めない言語の中から自分の言語を探すことになるため。

**旗を使わない。** 旗は国を指し、言語を指さない。英語もフランス語も、話す国は1つではない。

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

**根拠は、本人が実在のサイト20の画面から選んだもの**（2026-10-29、#1）。
イケてる：maggieappleton.com・csswizardry.com・boagworld.com。
イケてない：paco.me・catnose.me。

| 決まり | 選んだサイトでは |
|---|---|
| **最初の画面で、何をする人かを大きな1文で言い切る。** 名前と小さな本文だけにしない | 「Maggie makes visual essays about…」「I fix the problems plaguing digital services.」が画面を占める。イケてない2つは、読まないと何をする人か分からない |
| **地か最初の面に色を持つ。** 真っ白の地に灰色の文字だけにしない | 生成りの地（maggie）、写真の紫（csswizardry）、濃い紺（boagworld） |
| **写真・絵・表情のある書体で、人の気配を出す** | 太いセリフ体の見出し（maggie・boagworld）、本人の写真（csswizardry）、絵のカード（boagworld） |

**決め手にしないこと**：横幅を使って中身を詰めるかどうか。本人が選ばなかった。

**日本語の見出しで「表情のある書体」に当たるのは明朝体である**（欧文のセリフ体に当たる）。
本文は読みやすさ（3章）を優先し、ゴシック体のままでよい。
