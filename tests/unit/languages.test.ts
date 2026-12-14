import { describe, expect, it } from "vitest";
import { alternates, byLanguage, isLanguage, languagePath, pickLanguage } from "@/lib/languages";

describe("ブラウザの言語から、開く版を選ぶ", () => {
  it.each([
    ["日本語を先に選んでいる", "ja,en;q=0.8", "ja"],
    ["英語を先に選んでいる", "en-US,en;q=0.9,ja;q=0.5", "en"],
    ["どの言語にも当たらない", "fr-FR,fr;q=0.9", "en"],
    ["当たらない言語のあとに日本語がある", "fr,ja;q=0.5", "ja"],
    ["言語の設定が無い", null, "en"],
    ["空", "", "en"],
    ["q の高い方を先にする", "en;q=0.5,ja;q=0.9", "ja"],
    ["q が同じなら、書いた順", "en;q=0.8,ja;q=0.8", "en"],
    ["q=0 は選ばない", "ja;q=0,en;q=0.1", "en"],
    ["q=0 しか無い", "ja;q=0", "en"],
    ["* は言語として扱わない", "*", "en"],
    ["* のあとに日本語がある", "*,ja;q=0.1", "ja"],
    ["大文字と地域", "JA-JP", "ja"],
    ["空白が混じる", " ja ; q=0.8 , en ; q=0.9 ", "en"],
    ["q 以外の引数がある", "ja;level=1;q=0.5,en;q=0.4", "ja"],
    ["空の項目がある", ",,ja", "ja"],
  ])("%s（%j）なら %s", (_, header, lang) => {
    expect(pickLanguage(header)).toBe(lang);
  });

  it("q が数でなければ、その言語は選ばない", () => {
    // current behavior: NaN になり、q=0 と同じく外れる
    expect(pickLanguage("ja;q=abc")).toBe("en");
  });
});

describe("言語の名前か", () => {
  it.each([
    ["ja", true],
    ["en", true],
    ["fr", false],
    ["JA", false],
    ["", false],
  ])("%j は %s", (value, ok) => {
    expect(isLanguage(value)).toBe(ok);
  });
});

describe("言語の付いていない道を、読む人の言語の版へ送る", () => {
  it.each([
    ["/", "ja", "/ja"],
    ["/", "en-US", "/en"],
    ["/cases", "ja,en;q=0.8", "/ja/cases"],
    ["/contact", "fr", "/en/contact"],
    ["/cases/some-case", "ja", "/ja/cases/some-case"],
  ])("%s を %s なら %s へ", (pathname, header, to) => {
    expect(languagePath(pathname, header)).toBe(to);
  });

  it.each(["/ja", "/en", "/ja/cases", "/en/contact"])("%s は言語が付いているので送らない", (pathname) => {
    expect(languagePath(pathname, "ja")).toBeNull();
  });

  it("言語の名前で始まるだけの道は、言語が付いていないとみなす", () => {
    expect(languagePath("/japan", "ja")).toBe("/ja/japan");
  });
});

describe("ほかの言語の版", () => {
  it("トップは、x-default を / にする", () => {
    expect(alternates("ja", "")).toEqual({
      canonical: "/ja",
      languages: { ja: "/ja", en: "/en", "x-default": "/" },
    });
  });

  it("トップ以外は、x-default を英語の版にする", () => {
    expect(alternates("ja", "/profile")).toEqual({
      canonical: "/ja/profile",
      languages: { ja: "/ja/profile", en: "/en/profile", "x-default": "/en/profile" },
    });
  });
});

describe("言語ごとの値", () => {
  it("日本語とほかの言語の値をまとめる", () => {
    expect(byLanguage("はい", { en: "Yes" })).toEqual({ ja: "はい", en: "Yes" });
  });
});
