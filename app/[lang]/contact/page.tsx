import type { Metadata } from "next";
import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { content, type TermIcon } from "@/lib/content";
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

const termIcons: Record<TermIcon, ReactNode> = {
  rate: <path d="M7 4l5 7 5-7M12 11v9M8 13h8M8 16.5h8" />,
  hours: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3 2" />
    </>
  ),
  contract: <path d="M7 3.5h7l4 4v13H7zM14 3.5v4h4M9.5 12h6M9.5 15.5h6" />,
  consultation: <path d="M5 6.5h14v9H10l-4 3.5v-3.5H5z" />,
};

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
    sendFailedTitle: <Phrases>{sentences(w.sendFailed)[0].replace(/[。.]$/, "")}</Phrases>,
    sendFailedNote: (
      <Phrases>
        {sentences(w.sendFailed)
          .slice(1)
          .join(lang === "ja" ? "" : " ")}
      </Phrases>
    ),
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
              {t.contact.terms.map(({ icon, term, value, detail }) => (
                <div key={term}>
                  <dt>
                    <span className={styles.termIcon} aria-hidden="true">
                      <svg viewBox="0 0 24 24">{termIcons[icon]}</svg>
                    </span>
                    {term}
                  </dt>
                  <dd>
                    <span className={styles.termValue}>
                      <Phrases>{value}</Phrases>
                    </span>
                    {detail ? (
                      <span className={styles.termDetail}>
                        {sentences(detail).map((line) => (
                          <span key={line}>
                            <Phrases>{line}</Phrases>
                          </span>
                        ))}
                      </span>
                    ) : null}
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
