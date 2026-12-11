import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { content } from "@/lib/content";
import { alternates, isLanguage } from "@/lib/languages";
import { words } from "@/lib/words";
import { ComingSoon, Page, PageTitle, hasBody } from "../_components/site";
import { ContactForm } from "./contact-form";

export async function generateMetadata({ params }: PageProps<"/[lang]/contact">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLanguage(lang)) notFound();
  return { title: `${words[lang].contact} | ${words[lang].name}`, alternates: alternates(lang, "/contact") };
}


export default async function Contact({ params }: PageProps<"/[lang]/contact">) {
  const { lang } = await params;
  if (!isLanguage(lang)) notFound();
  if (!hasBody(lang)) return <ComingSoon lang={lang} path="/contact" />;
  const w = words[lang];

  return (
    <Page lang={lang} path="/contact">
      <main className="wrap page">
        <PageTitle en="Contact">{w.contact}</PageTitle>

        <div className="contact-layout">
          <section className="contact-terms" aria-labelledby="before-contact">
            <h2 id="before-contact" className="section-h2">
              {w.beforeContact}
            </h2>
            <dl className="terms-list">
              {content(lang).contact.terms.map((t) => (
                <div key={t.term}>
                  <dt>{t.term}</dt>
                  <dd>{t.body}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section className="contact-form-section" aria-label={w.contact}>
            <ContactForm lang={lang} />
          </section>
        </div>
      </main>
    </Page>
  );
}
