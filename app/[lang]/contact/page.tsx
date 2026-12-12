import type { Metadata } from "next";
import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { content } from "@/lib/content";
import { contactFields, contactLimits, type ContactField } from "@/lib/contact";
import { isLanguage, type Language } from "@/lib/languages";
import { pageMetadata } from "@/lib/metadata";
import { words } from "@/lib/words";
import Image from "next/image";
import portrait from "@/public/images/portrait.jpg";
import { Phrases } from "../_components/phrases";
import { More, Page, href } from "../_components/site";
import { ContactForm, type ContactTexts } from "./contact-form";
import ui from "../_components/site.module.css";
import styles from "./contact.module.css";

export async function generateMetadata({ params }: PageProps<"/[lang]/contact">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLanguage(lang)) notFound();
  return pageMetadata(lang, "/contact", [words[lang].contact], content(lang).contact.description);
}

function sentences(text: string) {
  return text.split(/(?<=[。.]) ?/).filter(Boolean);
}

function contactTexts(lang: Language): ContactTexts {
  const w = words[lang];
  const limits = Object.fromEntries(
    contactFields.map((field) => [field, <Phrases key={field}>{w.errorTooLong(contactLimits[field])}</Phrases>]),
  ) as Record<ContactField, ReactNode>;
  const [sentTitle, ...sentNote] = sentences(w.sent);
  return {
    privacy: sentences(w.privacy).map((sentence, i) => (
      <span key={i}>
        <Phrases>{sentence}</Phrases>
      </span>
    )),
    sentTitle: <Phrases>{sentTitle.replace(/[。.]$/, "")}</Phrases>,
    sentNote: <Phrases>{sentNote.join(lang === "ja" ? "" : " ")}</Phrases>,
    next: (
      <>
        <More href={href(lang, "/cases")} primary>
          {w.seeCases}
        </More>
        <More href={href(lang, "")}>{w.home}</More>
      </>
    ),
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
  const t = content(lang);

  return (
    <Page lang={lang} path="/contact">
      <main className={`${ui.wrap} ${ui.page} ${styles.contact}`}>
        <div className={styles.contactCard}>
          <div className={styles.contactSide}>
            <h1 className={styles.contactTitle}>
              <Phrases>{w.contact}</Phrases>
            </h1>
            <p className={styles.contactLead}>
              <Phrases>{w.contactLead}</Phrases>
            </p>
            <div className={styles.contactWho}>
              <Image className={styles.contactPhoto} src={portrait} alt="" sizes="56px" />
              <p>
                <span className={styles.contactName}>{w.name}</span>
                <span className={styles.contactKicker}>{t.home.kicker}</span>
              </p>
            </div>
            <dl className={styles.contactTerms}>
              {t.contact.terms.map(({ term, body }) => (
                <div key={term}>
                  <dt>{term}</dt>
                  <dd>
                    <Phrases>{body}</Phrases>
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          <section className={styles.contactMain} aria-label={w.contact}>
            <ContactForm lang={lang} texts={contactTexts(lang)} />
          </section>
        </div>
      </main>
    </Page>
  );
}
