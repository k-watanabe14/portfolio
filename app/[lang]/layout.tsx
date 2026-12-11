import { Analytics } from "@vercel/analytics/next";
import type { Metadata } from "next";
import { Cormorant_Garamond, Lato, Noto_Sans_JP } from "next/font/google";
import { isLanguage, languages, origin, original } from "@/lib/languages";
import { Track } from "./_components/track";
import "../globals.css";

const font = Noto_Sans_JP({ subsets: ["latin"], weight: ["300", "400", "500"], display: "swap", variable: "--font-ja" });
const latin = Lato({ subsets: ["latin"], weight: ["300", "400", "700"], style: ["normal", "italic"], display: "swap", variable: "--font-en" });
const numerals = Cormorant_Garamond({ subsets: ["latin"], weight: ["300"], display: "swap", variable: "--font-num" });

export async function generateStaticParams() {
  return languages.map((lang) => ({ lang }));
}

export const dynamicParams = false;

export const metadata: Metadata = {
  metadataBase: new URL(origin),
  twitter: { card: "summary_large_image" },
  robots: { index: false },
};

export default async function Layout({
  children,
  params,
}: LayoutProps<"/[lang]">) {
  const { lang } = await params;

  return (
    <html lang={isLanguage(lang) ? lang : original} className={`${font.variable} ${latin.variable} ${numerals.variable}`}>
      <body>
        {children}
        <Track />
        <Analytics />
      </body>
    </html>
  );
}
