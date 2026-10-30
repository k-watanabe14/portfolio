// プロトタイプの本文（#1・#4）。日本語だけ。英語の版は、本文が固まってから書き直す（docs/rules/languages.md）。
// 並びは docs/decisions/0035、載せてよい範囲は docs/rules/content.md。
// **［本人に聞く：…］は、まだ本人から事実をもらっていないところ。** 画面では色を変えて出す。公開の前にすべて埋める
// 本文は MDX に移す（docs/decisions/0002）。いまは中身と並びを確かめるために、ここに置く

export const ask = /［本人に聞く：[^］]*］/g;

export type CaseStudy = {
  slug: string;
  // 仕事（依頼と前職）を主に、開発（自分で作ったもの）を副に置く
  group: "work" | "development";
  // 一覧と題に添える線のアイコン（app/[lang]/_components/icons.tsx）
  icon: "nodes" | "chart" | "chat" | "book";
  title: string;
  kind: string;
  period: string;
  summary: string;
  sections: { heading: string; body: string[] }[];
  technologies: string;
};

export const caseStudies: CaseStudy[] = [
  {
    slug: "ai-projects",
    group: "work",
    icon: "nodes",
    title: "AI プロジェクトを、論点の整理から提案と推進まで受け持つ",
    kind: "依頼（コーピー、SIGNATE）",
    period: "2023年〜",
    summary:
      "AI の開発会社2社から依頼を受け、その先のお客さんの AI プロジェクトを、PM とコンサルタントとして受け持っています。現状の業務と論点の整理から、検証、提案、推進まで。［本人に聞く：結果を1行］",
    sections: [
      {
        heading: "状況",
        body: [
          "お客さんは、製造業や建設業の、社員数千人の企業です。扱ったのは、需要予測、物体検出、帳票の読み取り（OCR と生成 AI）、組合わせ最適化などです。",
        ],
      },
      { heading: "課題", body: ["［本人に聞く：依頼の時点で、何が決まっていなかったか］"] },
      {
        heading: "役割",
        body: [
          "PM とコンサルタント。お客さんとの要件とスコープの調整、計画、報告、進捗・タスク・課題の管理、メンバーのまとめとレビューを受け持ちます。体制はお客さんを含めて約10名で、部下は4名でした。",
        ],
      },
      {
        heading: "進め方",
        body: [
          "まず、いまの業務とシステムを整理し、課題と論点を並べて、ロードマップを作ります。検証の段階では、実績のデータを分析し、AI の予測の精度を上げる案を考えて確かめます。次の段階に進むときは、提案書・見積書・契約書を作って提案します。",
        ],
      },
      {
        heading: "結果",
        body: [
          "［本人に聞く：結果を1〜2行］",
          "コーピーからは2023年5月から2025年12月まで、SIGNATE からは2024年5月から、続けて依頼を受けています。",
        ],
      },
    ],
    technologies: "Python、AWS、GitLab",
  },
  {
    slug: "demand-forecasting",
    group: "work",
    icon: "chart",
    title: "小売業の需要予測を、要件定義から改善と拡大の提案まで",
    kind: "前職（アクセンチュア）",
    period: "2021〜2023年",
    summary:
      "小売業のお客さんの需要予測のシステムで、要件定義、開発、精度の改善、システムの拡大の提案までを担当しました。続く本格導入では、テストチームを率いました。",
    sections: [
      {
        heading: "状況",
        body: ["需要予測を、システムとして店舗で使える形にする段階でした。体制は約50名です。"],
      },
      { heading: "課題", body: ["［本人に聞く：何が問題だったか］"] },
      {
        heading: "役割",
        body: [
          "要件定義書を書いてお客さんに説明し、予測の処理を R から Python に作り直して、システムに要る処理と API を実装しました。部下は2名です。",
          "続く本格導入（需要予測や発注の推奨など6つのサブシステム、約100名）では、テストチームを率い、開発チームを支えました。部下は4名です。",
        ],
      },
      {
        heading: "進め方",
        body: [
          "予測の結果を分析し、精度が落ちる原因を探して、改善の案を確かめ、お客さんに説明してから実装し、店舗に広げました。扱った課題は、新商品の予測、イベントの影響、欠品の判定、例外の日への対応などです。",
        ],
      },
      { heading: "結果", body: ["［本人に聞く：どうなったか。数字は書かない］"] },
    ],
    technologies: "Python、R、SQL、AWS、PostgreSQL、Spark、LightGBM、MLflow",
  },
  {
    slug: "generative-ai",
    group: "work",
    icon: "chat",
    title: "社内向けの生成 AI のプロダクトを作る",
    kind: "依頼（JPデジタル）",
    period: "2024〜2026年",
    summary:
      "Azure OpenAI を使った社内向けの生成 AI のプロダクトを、開発者として作りました。要件定義と設計から、機能の実装、ダッシュボードとバッチ、改善の提案まで。",
    sections: [
      { heading: "状況", body: ["［本人に聞く：どんな状況から始まったか］"] },
      { heading: "課題", body: ["［本人に聞く：何が問題だったか］"] },
      {
        heading: "役割",
        body: ["開発者。要件定義と設計、新しい機能の実装、ダッシュボードとバッチの実装、改善策の提案を担当しました。"],
      },
      { heading: "結果", body: ["［本人に聞く：どうなったか］"] },
    ],
    technologies: "Python（Streamlit、Django）、TypeScript（Next.js）、Azure OpenAI、MySQL",
  },
  {
    slug: "hontabi",
    group: "development",
    icon: "book",
    title: "ほんたび：読書会の運営と参加者のためのアプリ",
    kind: "自分で作ったもの",
    period: "2026年〜",
    summary:
      "代表を務める読書会「本と旅人」の、申込・受付・卓の割り当て・参加の記録を扱うアプリです。2026年1月から AI エージェントに任せてひとりで作り、登録者は300人で、毎回の参加者は約30人です。",
    sections: [
      {
        heading: "状況",
        body: [
          "本と旅人は、2023年7月に始め、ほぼ毎週開いている読書会です。運営は、Google Apps Script とスプレッドシートで回していました。",
        ],
      },
      {
        heading: "課題",
        body: ["参加者の管理、メールのやりとり、当日の受付や精算に、運営の手間がかかっていました。"],
      },
      {
        heading: "役割",
        body: ["本と旅人の代表として運営しながら、アプリをひとりで作っています。コードは AI エージェントに任せ、判断は私がして、1件ずつ書き残します。"],
      },
      {
        heading: "結果",
        body: [
          "参加者の管理、メールのやりとり、受付や精算の手間が、大きく減りました。卓の番号は、前日から同じ卓の顔ぶれと一緒に見られます。",
          "2026年10月29日の時点で、コミットは1,195、判断の記録は222件です。",
        ],
      },
    ],
    technologies: "Next.js、React、Prisma、Supabase、Vercel",
  },
];

export const site = {
  email: "info@kazumawatanabe.com",
  linkedin: "https://www.linkedin.com/in/kazuma-watanabe/",
  repository: "https://github.com/k-watanabe14/portfolio",
  note: "https://note.com/kazuma_watanabe0/n/n480e8525c447",
  hontotabibito: "https://hontotabibito.com/",
  updated: "2026-10-30",
};
