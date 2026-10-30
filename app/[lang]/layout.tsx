import type { Metadata } from "next";
import { Cormorant_Garamond, Lato, Noto_Sans_JP } from "next/font/google";
import { isLanguage, languages, original } from "@/lib/languages";
import "../globals.css";

// 細い書体。手本は yasudayuko.com（docs/rules/screen.md 4章）
const font = Noto_Sans_JP({ subsets: ["latin"], weight: ["300", "400", "500"], display: "swap", variable: "--font-ja" });
const latin = Lato({ subsets: ["latin"], weight: ["300", "400"], style: ["normal", "italic"], display: "swap", variable: "--font-en" });
const numerals = Cormorant_Garamond({ subsets: ["latin"], weight: ["300"], display: "swap", variable: "--font-num" });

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
    <html lang={isLanguage(lang) ? lang : original} className={`${font.variable} ${latin.variable} ${numerals.variable}`} suppressHydrationWarning>
      <body>
        {/* プロトタイプのあいだだけ：見た目を 12（yasudayuko.com）と 14（toshiyukihashimoto.jp）で切り替えて比べる */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var q=new URLSearchParams(location.search).get("look");if(q==="12"||q==="14")localStorage.setItem("look",q);document.documentElement.dataset.look=localStorage.getItem("look")||"12";}catch(e){document.documentElement.dataset.look="12";}})();`,
          }}
        />
        {children}
        <p className="look-switch">
          見た目：<a href="?look=12">12</a>
          <a href="?look=14">14</a>
        </p>
      </body>
    </html>
  );
}
