import type { Language } from "./languages";

// UIの言葉（docs/rules/words.md）。用語集にある語は、docs/glossary.md の訳語に合わせる。
// **日本語の形が型になる。** ほかの言語で語が欠けたら、型検査で落ちる（docs/rules/test.md）
const ja = {
  name: "渡部和馬",
  description: "渡部和馬のポートフォリオ",
  comingSoon: "準備中",
  notFound: "ページが見つかりません",
};

export const words: Record<Language, typeof ja> = {
  ja,
  en: {
    name: "Kazuma Watanabe",
    description: "Portfolio of Kazuma Watanabe",
    comingSoon: "Coming soon",
    notFound: "Page not found",
  },
};
