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
        <main className="wrap not-found">
          <p className="not-found-code" aria-hidden="true">
            404
          </p>
          {languages.map((lang) => (
            <section key={lang} lang={lang} className="not-found-section">
              <h1>{words[lang].notFound}</h1>
              <p className="mores">
                <Link className="more" href={`/${lang}`}>
                  {words[lang].home}
                </Link>
                <Link className="more" href={`/${lang}/cases`}>
                  {words[lang].cases}
                </Link>
              </p>
            </section>
          ))}
        </main>
      </body>
    </html>
  );
}
