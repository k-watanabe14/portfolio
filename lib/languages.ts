export const origin = "https://kazumawatanabe.com";

export const languages = ["ja", "en"] as const;

export type Language = (typeof languages)[number];

export const original: Language = "ja";

export const fallback: Language = "en";

/** 言語ごとの決まり。言語を足すときは、ここにも足す */
export const languageInfo: Record<Language, { name: string; ogLocale: string; sentenceGap: string }> = {
  ja: { name: "日本語", ogLocale: "ja_JP", sentenceGap: "" },
  en: { name: "English", ogLocale: "en_US", sentenceGap: " " },
};

export function isLanguage(value: string): value is Language {
  return (languages as readonly string[]).includes(value);
}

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

/** 言語の付いていない道なら、読む人の言語の版の道を返す。言語が付いていれば null */
export function languagePath(pathname: string, acceptLanguage: string | null): string | null {
  if (isLanguage(pathname.split("/")[1] ?? "")) return null;
  return `/${pickLanguage(acceptLanguage)}${pathname === "/" ? "" : pathname}`;
}

export function alternates(lang: Language, path: string) {
  return {
    canonical: `/${lang}${path}`,
    languages: {
      ...Object.fromEntries(languages.map((l) => [l, `/${l}${path}`])),
      "x-default": path === "" ? "/" : `/${fallback}${path}`,
    },
  };
}

export function byLanguage<T>(ja: T, others: Record<Exclude<Language, "ja">, NoInfer<T>>): Record<Language, T> {
  return { ja, ...others };
}
