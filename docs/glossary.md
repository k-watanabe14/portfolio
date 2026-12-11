# 用語集

**ここに入るのは、このサイトの中で特別な意味を持つ語と、その語の日本語・英語での呼び名。**

**語の定義と訳語はここだけが持つ。** 決めた理由は ADR に残し、「詳しく」の列から辿る。

**1つの語に1つの意味。1つの言語に1つの訳語。** 同じものを2つの名前で呼ばない。
別のものに同じ名前を付けない。

**画面に出す語は、ここで訳語を決めてから使う。** 英語の列が空の語は、
まだ画面に出していない語である。

## 名前

| 語 | 意味 | English | 詳しく | 使わない言葉 |
|---|---|---|---|---|
| 渡部和馬 | 本人の名前。サイトの名前も兼ねる | Kazuma Watanabe | | |

## 頼めること

**頼めることは2つだけ。主役から順に並べる**（本人の判断、2026-10-29）。

| 語 | 意味 | English | 詳しく | 使わない言葉 |
|---|---|---|---|---|
| コンサルティング | 主役の仕事。AI プロジェクトを、要件やスコープが決まっていない段階から、論点の整理・PoC・提案・推進まで受け持つ。プロジェクトの管理も含む | | [0001](./decisions/0001-the-site-exists-to-bring-in-contract-work.md) | PM |
| 開発 | 脇役の仕事。AI と Web アプリの検証と実装 | | [0001](./decisions/0001-the-site-exists-to-bring-in-contract-work.md) | |

## サイトの作り

| 語 | 意味 | English | 詳しく | 使わない言葉 |
|---|---|---|---|---|
| 固定ページ | 全言語でそろえるページ。トップ・事例・自己紹介・お問い合わせ | | [0003](./decisions/0003-start-with-japanese-and-english-add-french-later.md)、[0028](./decisions/0028-answer-on-the-top-page-and-go-deeper-on-separate-pages.md)、[0039](./decisions/0039-the-look-follows-yasudayuko-and-the-menu-has-four-items.md) | |
| 記事 | 発信のために書く文章。1言語だけでもよい | | [0003](./decisions/0003-start-with-japanese-and-english-add-french-later.md) | |
| 作品 | 自分で作って、中身を見せられるもの。依頼する人が腕を判断する材料 | | [0001](./decisions/0001-the-site-exists-to-bring-in-contract-work.md) | |
| 実績 | 依頼を受けてやった仕事。秘密保持契約があるものを含む | | [content.md](./rules/content.md) | |
| 経歴 | これまでの仕事と学びの流れ。自己紹介のページの中と、トップの段に置く | Career | [0001](./decisions/0001-the-site-exists-to-bring-in-contract-work.md)、[0028](./decisions/0028-answer-on-the-top-page-and-go-deeper-on-separate-pages.md)、[0055](./decisions/0055-rename-the-about-page-to-self-introduction-and-draw-career-as-arrows.md) | |
| 自己紹介 | 本人の紹介・経歴・技術・学歴と試験・人となりを置いたページ | About | [0055](./decisions/0055-rename-the-about-page-to-self-introduction-and-draw-career-as-arrows.md) | 経歴（ページの名前として） |
| 事例 | 何をどこまで任せられるかを示す、1件ずつの仕事や作品。1件ずつ詳細のページを持ち、事例のページに全件をカードで並べる。実績と作品の両方を含み、どちらかを明記する | Case studies | [0042](./decisions/0042-write-each-case-from-my-career-deck-without-naming-its-client.md)、[0043](./decisions/0043-show-areas-and-selected-cases-and-give-each-case-a-graphical-page.md) | |
| 経験の領域 | 領域ごとに案件・役割・担当した工程を並べ、工程を帯で塗った図。トップに置く | Areas of experience | [0043](./decisions/0043-show-areas-and-selected-cases-and-give-each-case-a-graphical-page.md)、[0048](./decisions/0048-show-what-i-can-do-at-a-glance-on-the-top-page.md)、[0051](./decisions/0051-the-cases-page-lists-every-case-with-an-area-filter.md) | |
| お問い合わせ | 送る前に知っておいてほしい条件と、問い合わせのフォームを置いたページ。そこへの入口もすべてこの名前で呼ぶ | Contact | [0046](./decisions/0046-take-inquiries-with-a-form-on-a-page-named-contact.md) | 頼み方、相談する、ご相談・ご依頼（同じページを別の名前で呼ばない） |

## 言語

| 語 | 意味 | 詳しく | 使わない言葉 |
|---|---|---|---|
| 原本 | 固定ページの元になる日本語の版。ほかの言語はここから作る | [languages.md](./rules/languages.md) | 原文 |
| 書き直し | 原本の事実を変えずに、読む人に合わせて文を作り直すこと。直訳の反対 | [languages.md](./rules/languages.md) | 意訳 |
