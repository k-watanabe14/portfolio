import type { Metadata } from "next";
import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { content } from "@/lib/content";
import { contactFields, contactLimits, type ContactField } from "@/lib/contact";
import { isLanguage, type Language } from "@/lib/languages";
import { pageMetadata } from "@/lib/metadata";
import { words } from "@/lib/words";
import { Phrases } from "../_components/phrases";
import Image from "next/image";
import portrait from "@/public/images/portrait.jpg";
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
  const t = content(lang).home;

  return (
    <Page lang={lang} path="/contact">
      <main className={`${ui.wrap} ${ui.page}`}>
        <div className={styles.contactSplit}>
          <div className={styles.contactPanel}>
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
                <span className={styles.contactKicker}>{t.kicker}</span>
              </p>
            </div>
            <p className={styles.contactNotes}>
              {sentences(w.privacy).map((sentence, i) => (
                <span key={i}>
                  <Phrases>{sentence}</Phrases>
                </span>
              ))}
            </p>
          </div>

          <section className={styles.contactFormSection} aria-label={w.contact}>
            <ContactForm lang={lang} texts={contactTexts(lang)} />
          </section>
        </div>
      </main>
    </Page>
  );
}
