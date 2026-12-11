import { describe, expect, test } from "vitest";
import { caseStudies, caseStudy, content } from "@/lib/content";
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

describe("トップページ", () => {
  test.each(languages)("%s では、工程の言葉がどれも、ヒーローの文に順に出てくる", (lang) => {
    const { lead, steps } = content(lang).home;
    let from = 0;
    for (const step of steps) {
      const at = lead.indexOf(step, from);
      expect(at, step).toBeGreaterThanOrEqual(0);
      from = at + step.length;
    }
  });

  test.each(languages)("%s では、強める言葉がどれも、メッセージに出てくる", (lang) => {
    const { message, accents } = content(lang).home;
    for (const accent of accents) expect(message).toContain(accent);
  });

  test.each(languages)("%s では、本と旅人の数字がどれも、事例の本文と同じ", (lang) => {
    const text = JSON.stringify(caseStudy(lang, "hontabi"));
    for (const { value } of content(lang).home.people) expect(text).toContain(value.toLocaleString("en-US"));
  });
});
