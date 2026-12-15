import { GoogleAnalytics } from "@next/third-parties/google";
import { Analytics } from "@vercel/analytics/next";
import type { Metadata } from "next";
import { isLanguage, languages, origin, original } from "@/lib/languages";
import { indexed, siteMetadata } from "@/lib/metadata";
import { fonts } from "./_components/fonts";
import { gaId } from "./_components/measure";
import { Track } from "./_components/track";
import "../globals.css";

export async function generateStaticParams() {
  return languages.map((lang) => ({ lang }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  return {
    ...siteMetadata(isLanguage(lang) ? lang : original),
    metadataBase: new URL(origin),
    twitter: { card: "summary_large_image" },
    ...(indexed ? {} : { robots: { index: false } }),
  };
}

export default async function Layout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;

  return (
    <html lang={isLanguage(lang) ? lang : original} className={fonts}>
      <body>
        {children}
        <Track />
        {process.env.NEXT_PUBLIC_VERCEL_ENV ? <Analytics /> : null}
        {gaId ? <GoogleAnalytics gaId={gaId} /> : null}
      </body>
    </html>
  );
}
