import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { content, site } from "@/lib/content";
import { alternates, isLanguage } from "@/lib/languages";
import { words } from "@/lib/words";
import { Coverage } from "./_components/coverage";
import { ComingSoon, Heading, More, Page, hasBody, href } from "./_components/site";
import portrait from "@/public/images/portrait.jpg";

export async function generateMetadata({
  params,
}: PageProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLanguage(lang)) notFound();

  return {
    title: words[lang].name,
    description: words[lang].description,
    alternates: alternates(lang, ""),
  };
}

export default async function Top({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLanguage(lang)) notFound();
  if (!hasBody(lang)) return <ComingSoon lang={lang} path="" />;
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
              <span className="name-en" lang="en">
                Kazuma Watanabe
              </span>
            </h1>
            <p className="hero-message">{t.message}</p>
            <p className="lead">{t.lead}</p>
            <div className="actions">
              <More href={href(lang, "/contact")} primary>
                {w.contact}
              </More>
              <More href={href(lang, "/cases")}>{w.seeCases}</More>
            </div>
          </div>
          <div className="hero-photo">
            <Image src={portrait} alt={t.portraitAlt} priority sizes="(max-width: 860px) 128px, 280px" />
          </div>
        </section>

        <section className="band">
          <Heading en="Service">{w.service}</Heading>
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
          <Heading en="Areas of experience">{w.areas}</Heading>
          <div className="top-cases">
            <p className="top-cases-lead">{t.areasLead}</p>
            <Coverage lang={lang} />
          </div>
          <div className="band-more">
            <More href={href(lang, "/cases")}>{w.cases}</More>
          </div>
        </section>

        <section className="profile">
          <Heading en="About">{w.timeline}</Heading>
          <div className="profile-body">
            <Image className="profile-photo" src={portrait} alt="" sizes="160px" />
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
