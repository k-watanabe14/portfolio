import type { Metadata } from "next";
import Link from "next/link";
import { languages, original } from "@/lib/languages";
import { words } from "@/lib/words";
import "./globals.css";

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
