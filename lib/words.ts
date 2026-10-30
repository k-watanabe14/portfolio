import type { Language } from "./languages";

// UIの言葉（docs/rules/words.md）。用語集にある語は、docs/glossary.md の訳語に合わせる。
// **日本語の形が型になる。** ほかの言語で語が欠けたら、型検査で落ちる（docs/rules/test.md）
const ja = {
  name: "渡部和馬",
  description: "渡部和馬のポートフォリオ",
  comingSoon: "準備中",
  notFound: "ページが見つかりません",
  menu: "メニュー",
  home: "ホーム",
  work: "仕事",
  development: "開発",
  language: "言語",
  cases: "事例",
  howIBuild: "作り方",
  about: "経歴",
  workWithMe: "頼み方",
  contact: "相談する",
  seeCases: "事例を見る",
  otherCases: "ほかの事例",
  updated: "更新",
  thisRepository: "このサイトの repo",
};

export const words: Record<Language, typeof ja> = {
  ja,
  en: {
    name: "Kazuma Watanabe",
    description: "Portfolio of Kazuma Watanabe",
    comingSoon: "Coming soon",
    notFound: "Page not found",
    menu: "Menu",
    home: "Home",
    work: "Work",
    development: "Development",
    language: "Language",
    cases: "Case studies",
    howIBuild: "How I build",
    about: "About",
    workWithMe: "Work with me",
    contact: "Contact",
    seeCases: "See case studies",
    otherCases: "Other case studies",
    updated: "Updated",
    thisRepository: "Source of this site",
  },
};
