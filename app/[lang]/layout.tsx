import type { Metadata } from "next";
import { isLanguage, languages, original } from "@/lib/languages";
import "../globals.css";

// 言語ごとの版をビルドのときに作り、一覧に無い言語（/fr など）は 404 にする
export async function generateStaticParams() {
  return languages.map((lang) => ({ lang }));
}

export const dynamicParams = false;

// canonical と hreflang を、プレビューでも本番の URL で出す
export const metadata: Metadata = {
  metadataBase: new URL("https://kazumawatanabe.com"),
  // **準備中のあいだは検索エンジンに載せない。** 名前で検索したときに「準備中」が出ないように。
  // 最小リリースで外す
  robots: { index: false },
};

// 根の layout を言語の下に置き、`html` の `lang` を言語ごとに出す（WCAG 2.2 SC 3.1.1）
export default async function Layout({
  children,
  params,
}: LayoutProps<"/[lang]">) {
  const { lang } = await params;

  return (
    <html lang={isLanguage(lang) ? lang : original}>
      <body>{children}</body>
    </html>
  );
}
