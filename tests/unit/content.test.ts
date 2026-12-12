import { describe, expect, test } from "vitest";
import { ask, caseStudies, caseStudy, content, slugs } from "@/lib/content";
import { languages } from "@/lib/languages";

const passedOnly = {
  ja: /情報処理安全確保支援士(?!試験)/,
  en: /Registered Information Security Specialist(?! Examination)/,
};

const toMain = process.env.GITHUB_BASE_REF === "main" || process.env.GITHUB_REF === "refs/heads/main";

describe("本文", () => {
  test.runIf(toMain).each(languages)("%s では、main に入る前に、［本人に聞く：…］が残っていない", (lang) => {
    const text = JSON.stringify([content(lang), caseStudies(lang)]);
    expect(text.match(ask) ?? []).toEqual([]);
  });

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

  // 読書会の数字（のべ参加・開催）はトップにだけ置く。アプリの登録者の数は事例にもあるので、食い違わないかを見る
  test.each(languages)("%s では、事例のアプリの登録者の数が、トップの数字にもある", (lang) => {
    const highlight = caseStudy(lang, "hontabi").highlight;
    expect(highlight).toBeDefined();
    expect(content(lang).home.people.map((p) => p.value)).toContain(highlight?.value);
  });
});

describe("事例", () => {
  const shape = (c: ReturnType<typeof caseStudy>) => ({
    actions: c.actions.length,
    reasons: c.reasons?.length,
    hard: c.hard?.length,
    changes: c.changes?.length,
    changesNote: c.changesNote !== undefined,
    flow: c.stack?.flow.map((step) => [step].flat().map((n) => [n.icon, n.tech])),
    base: c.stack?.base?.map((b) => b.tech),
  });

  test.each(slugs)("%s は、日本語と英語で、項目の数と、技術の図の形と名前が同じ", (slug) => {
    expect(shape(caseStudy("en", slug))).toEqual(shape(caseStudy("ja", slug)));
  });

  test.each(slugs)("%s は、取り組みの1つずつに理由が1つある", (slug) => {
    for (const lang of languages) {
      const c = caseStudy(lang, slug);
      if (c.reasons) expect(c.reasons).toHaveLength(c.actions.length);
    }
  });
});
