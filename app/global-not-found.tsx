import type { Metadata } from "next";
import Link from "next/link";
import { languages, original } from "@/lib/languages";
import { words } from "@/lib/words";
import "./globals.css";
import { fonts } from "./[lang]/_components/fonts";
import { Phrases } from "./[lang]/_components/phrases";
import ui from "./[lang]/_components/site.module.css";
import styles from "./not-found.module.css";

export const metadata: Metadata = {
  title: "404",
};

export default function GlobalNotFound() {
  return (
    <html lang={original} className={fonts}>
      <body>
        <main className={`${ui.wrap} ${styles.notFound}`}>
          <p className={styles.notFoundCode} aria-hidden="true">
            404
          </p>
          {languages.map((lang) => (
            <section key={lang} lang={lang} className={styles.notFoundSection}>
              <h1>
                <Phrases>{words[lang].notFound}</Phrases>
              </h1>
              <p className={ui.mores}>
                <Link className={ui.more} href={`/${lang}`}>
                  {words[lang].home}
                </Link>
                <Link className={ui.more} href={`/${lang}/cases`}>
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
