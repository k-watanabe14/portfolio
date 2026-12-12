import type { Metadata } from "next";
import { content } from "./content";
import { alternates, languageInfo, origin, type Language } from "./languages";
import { words } from "./words";

/**
 * 検索エンジンに載せるか。公開するときに true にする（#31）。
 * false のあいだは、全ページを noindex にし、robots.txt でサイトマップを示さない。
 */
export const indexed = false;

export function siteMetadata(lang: Language): Metadata {
  const title = { template: `%s | ${words[lang].name}`, default: `${words[lang].name} | ${content(lang).home.kicker}` };
  return { title, openGraph: { title } };
}

export function pageMetadata(lang: Language, path: string, title: string[], description: string): Metadata {
  const w = words[lang];
  const own = title.length > 0 ? { title: title.join(" | ") } : {};
  return {
    ...own,
    description,
    alternates: alternates(lang, path),
    openGraph: {
      ...own,
      description,
      url: `${origin}/${lang}${path}`,
      siteName: w.name,
      locale: languageInfo[lang].ogLocale,
      type: "website",
      images: [{ url: `/${lang}/opengraph-image`, width: 1200, height: 630, alt: w.name }],
    },
  };
}
