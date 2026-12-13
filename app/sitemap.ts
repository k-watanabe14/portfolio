import type { MetadataRoute } from "next";
import { slugs } from "@/lib/content";
import { alternates, languages, origin } from "@/lib/languages";

const paths = ["", "/cases", ...slugs.map((slug) => `/cases/${slug}`), "/profile", "/contact"];

export default function sitemap(): MetadataRoute.Sitemap {
  return languages.flatMap((lang) =>
    paths.map((path) => ({
      url: `${origin}/${lang}${path}`,
      alternates: {
        languages: Object.fromEntries(
          Object.entries(alternates(lang, path).languages).map(([l, href]) => [l, `${origin}${href}`]),
        ),
      },
    })),
  );
}
