import { describe, expect, test } from "vitest";
import { caseStudies, content } from "@/lib/content";
import { languages } from "@/lib/languages";

const passedOnly = {
  ja: /情報処理安全確保支援士(?!試験)/,
  en: /Registered Information Security Specialist(?! Examination)/,
};

describe("本文", () => {
  test.each(languages)("%s では、試験に合格しただけの資格を、試験の名前で書く", (lang) => {
    const text = JSON.stringify([content(lang), caseStudies(lang)]);
    expect(text).not.toMatch(passedOnly[lang]);
  });
});
