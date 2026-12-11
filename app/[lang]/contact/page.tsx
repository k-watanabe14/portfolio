import type { Metadata } from "next";
import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { content } from "@/lib/content";
import { contactFields, contactLimits, type ContactField } from "@/lib/contact";
import { isLanguage, type Language } from "@/lib/languages";
import { pageMetadata } from "@/lib/metadata";
import { words } from "@/lib/words";
import { Phrases } from "../_components/phrases";
import { Page, PageTitle } from "../_components/site";
import { ContactForm, type ContactTexts } from "./contact-form";
import ui from "../_components/site.module.css";
import styles from "./contact.module.css";

export async function generateMetadata({ params }: PageProps<"/[lang]/contact">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLanguage(lang)) notFound();
  const w = words[lang];
  const description = content(lang).contact.terms.map((t) => w.term(t.term, t.body)).join(" ");
  return pageMetadata(lang, "/contact", [w.contact], description);
}


function contactTexts(lang: Language): ContactTexts {
  const w = words[lang];
  const limits = Object.fromEntries(
    contactFields.map((field) => [field, <Phrases key={field}>{w.errorTooLong(contactLimits[field])}</Phrases>]),
  ) as Record<ContactField, ReactNode>;
  return {
    hint: <Phrases>{`${w.messageHint} ${w.maxChars(contactLimits.message)}`}</Phrases>,
    privacy: <Phrases>{w.privacy}</Phrases>,
    sent: <Phrases>{w.sent}</Phrases>,
    sendFailed: <Phrases>{w.sendFailed}</Phrases>,
    errorRequired: <Phrases>{w.errorRequired}</Phrases>,
    errorEmail: <Phrases>{w.errorEmail}</Phrases>,
    errorTooLong: limits,
  };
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
                  <dd>
                    <Phrases>{t.body}</Phrases>
                  </dd>
                </div>
              ))}
            </dl>
          </section>

          <section className={styles.contactFormSection} aria-label={w.contact}>
            <ContactForm lang={lang} texts={contactTexts(lang)} />
          </section>
        </div>
      </main>
    </Page>
  );
}
