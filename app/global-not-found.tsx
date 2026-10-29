import type { Metadata } from "next";
import Link from "next/link";
import { languages, original } from "@/lib/languages";
import { words } from "@/lib/words";
import "./globals.css";

// 404。一覧に無い言語（/fr、/xyz）も、どのルートにも当たらない URL（/ja/xyz）もここに来る。
// 根の layout が [lang] の下にあり、どの言語の人か分からないので、全言語を並べる。
// layout を通らないので、`html` と `body` もここで出す
export const metadata: Metadata = {
  title: "404",
};

export default function GlobalNotFound() {
  return (
    <html lang={original}>
      <body>
        <main>
          {languages.map((lang) => (
            <section key={lang} lang={lang}>
              <h1>{words[lang].notFound}</h1>
              <Link href={`/${lang}`}>{words[lang].name}</Link>
            </section>
          ))}
        </main>
      </body>
    </html>
  );
}
