import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { content, site } from "@/lib/content";
import { isLanguage } from "@/lib/languages";
import { pageMetadata } from "@/lib/metadata";
import { words } from "@/lib/words";
import { Coverage } from "./_components/coverage";
import { Heading, More, Page, href } from "./_components/site";
import portrait from "@/public/images/portrait.jpg";

export async function generateMetadata({
  params,
}: PageProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLanguage(lang)) notFound();

  return pageMetadata(lang, "", [], content(lang).home.lead);
}

export default async function Top({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLanguage(lang)) notFound();
  const w = words[lang];
  const t = content(lang).home;

  return (
    <Page lang={lang} path="">
      <main>
        <section className="hero">
          <div className="hero-text">
            <p className="kicker">{t.kicker}</p>
            <h1 className="name">
              <span>{w.name}</span>
              {lang === "en" ? null : (
                <span className="name-en" lang="en">
                  Kazuma Watanabe
                </span>
              )}
            </h1>
            <p className="hero-message">{t.message}</p>
            <p className="lead">{t.lead}</p>
            <div className="actions">
              <More href={href(lang, "/contact")} primary track="hero">
                {w.contact}
              </More>
              <More href={href(lang, "/cases")}>{w.seeCases}</More>
            </div>
          </div>
          <div className="hero-photo">
            <Image src={portrait} alt={t.portraitAlt} loading="eager" fetchPriority="high" sizes="(max-width: 1055px) 128px, 320px" />
          </div>
        </section>

        <section className="band">
          <Heading>{w.service}</Heading>
          <div className="service">
            <ol className="service-steps phases">
              {t.steps.map((step) => (
                <li key={step} className="on">
                  {step}
                </li>
              ))}
            </ol>
            <div className="service-lane service-main">
              <h3 className="service-bar">{t.consulting.name}</h3>
              <p>{t.consulting.body}</p>
            </div>
            <div className="service-lane service-sub">
              <h3 className="service-bar">{t.development.name}</h3>
              <p>{t.development.body}</p>
            </div>
          </div>
        </section>

        <section className="panel">
          <Heading>{w.areas}</Heading>
          <div className="top-cases">
            <p className="top-cases-lead">{t.areasLead}</p>
            <Coverage lang={lang} />
          </div>
          <div className="band-more">
            <More href={href(lang, "/cases")}>{w.cases}</More>
          </div>
        </section>

        <section className="profile">
          <Heading>{w.timeline}</Heading>
          <div className="profile-body">
            <div>
              <p className="prose">{t.profile}</p>
              <div className="mores">
                <More href={href(lang, "/about")}>{w.about}</More>
                <More href={site.linkedin} lang={lang}>
                  LinkedIn
                </More>
              </div>
            </div>
          </div>
        </section>
      </main>
    </Page>
  );
}
