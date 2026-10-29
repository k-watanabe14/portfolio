// **言語の一覧はここだけが持つ**（docs/decisions/0003）。足せば /[lang] の全ページに広がる
export const languages = ["ja", "en"] as const;

export type Language = (typeof languages)[number];

// 原本の言語。ほかの言語はここから書き直す（docs/rules/languages.md）
export const original: Language = "ja";

// `/` で、ブラウザの言語設定がどの言語にも当たらない人の行き先（docs/decisions/0005）
export const fallback: Language = "en";

export function isLanguage(value: string): value is Language {
  return (languages as readonly string[]).includes(value);
}

// Accept-Language から、出せる言語のうちいちばん好まれているものを選ぶ。
// 地域（ja-JP の JP）は見ない。q の大きい順に見て、最初に当たったもの
export function pickLanguage(acceptLanguage: string | null): Language {
  const wanted = (acceptLanguage ?? "")
    .split(",")
    .map((part) => {
      const [tag, ...params] = part.split(";").map((s) => s.trim());
      const q = params.find((p) => p.startsWith("q="));
      return {
        base: tag.toLowerCase().split("-")[0],
        q: q ? Number(q.slice(2)) : 1,
      };
    })
    .filter((item) => item.base && item.q > 0)
    .sort((a, b) => b.q - a.q);

  return wanted.map((item) => item.base).find(isLanguage) ?? fallback;
}

// そのページの全言語の版と x-default（docs/rules/screen.md 1章）。
// path は言語より後ろの部分で、トップは ""。
// x-default は、トップなら振り分ける入口の `/`、ほかは fallback の言語の版
export function alternates(lang: Language, path: string) {
  return {
    canonical: `/${lang}${path}`,
    languages: {
      ...Object.fromEntries(languages.map((l) => [l, `/${l}${path}`])),
      "x-default": path === "" ? "/" : `/${fallback}${path}`,
    },
  };
}
