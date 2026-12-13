import type { MetadataRoute } from "next";
import { origin } from "@/lib/languages";
import { indexed } from "@/lib/metadata";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    ...(indexed ? { sitemap: `${origin}/sitemap.xml` } : {}),
  };
}
