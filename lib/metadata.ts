import type { Metadata } from "next";
import { content } from "./content";
import { alternates, origin, type Language } from "./languages";
import { words } from "./words";

export function pageMetadata(lang: Language, path: string, title: string[], description: string): Metadata {
  const w = words[lang];
  const full = title.length > 0 ? [...title, w.name].join(" | ") : `${w.name} | ${content(lang).home.kicker}`;
  return {
    title: { absolute: full },
    description,
    alternates: alternates(lang, path),
    openGraph: {
      title: full,
      description,
      url: `${origin}/${lang}${path}`,
      siteName: w.name,
      locale: lang === "ja" ? "ja_JP" : "en_US",
      type: "website",
      images: [{ url: `/${lang}/opengraph-image`, width: 1200, height: 630, alt: w.name }],
    },
  };
}
