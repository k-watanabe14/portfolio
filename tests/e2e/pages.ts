import { caseStudies } from "@/lib/content";
import { languages } from "@/lib/languages";

export const paths = ["", "/cases", `/cases/${caseStudies[0].slug}`, "/about", "/contact"] as const;

export const pages = languages.flatMap((lang) => paths.map((path) => ({ lang, path, url: `/${lang}${path}` })));
