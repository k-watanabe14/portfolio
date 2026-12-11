import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { content } from "@/lib/content";
import { isLanguage } from "@/lib/languages";
import { pageMetadata } from "@/lib/metadata";
import { words } from "@/lib/words";
import { Phrases } from "../_components/phrases";
import { Page, PageTitle } from "../_components/site";
import { ContactForm } from "./contact-form";
import ui from "../_components/site.module.css";
import styles from "./contact.module.css";

export async function generateMetadata({ params }: PageProps<"/[lang]/contact">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLanguage(lang)) notFound();
  const w = words[lang];
  const description = content(lang).contact.terms.map((t) => w.term(t.term, t.body)).join(" ");
  return pageMetadata(lang, "/contact", [w.contact], description);
}


export default async function Contact({ params }: PageProps<"/[lang]/contact">) {
  const { lang } = await params;
  if (!isLanguage(lang)) notFound();
  const w = words[lang];

  return (
    <Page lang={lang} path="/contact">
      <main className={`${ui.wrap} ${ui.page}`}>
        <PageTitle>{w.contact}</PageTitle>

        <div className={styles.contactLayout}>
          <section className={styles.contactTerms} aria-labelledby="before-contact">
            <h2 id="before-contact" className={`${styles.sectionH2} ${ui.sectionH2}`}>
              <Phrases>{w.beforeContact}</Phrases>
            </h2>
            <dl className={styles.termsList}>
              {content(lang).contact.terms.map((t) => (
                <div key={t.term}>
                  <dt>{t.term}</dt>
                  <dd>{t.body}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section className={styles.contactFormSection} aria-label={w.contact}>
            <ContactForm lang={lang} />
          </section>
        </div>
      </main>
    </Page>
  );
}
