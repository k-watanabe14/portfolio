import { slugs } from "@/lib/content";
import { languages } from "@/lib/languages";

export const paths = ["", "/cases", `/cases/${slugs[0]}`, "/profile", "/contact"] as const;

export const pages = languages.flatMap((lang) => paths.map((path) => ({ lang, path, url: `/${lang}${path}` })));
