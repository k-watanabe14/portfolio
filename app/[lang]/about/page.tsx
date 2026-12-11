import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { career, careerSteps, content, educationYears, site } from "@/lib/content";
import { isLanguage, languages, origin, type Language } from "@/lib/languages";
import { pageMetadata } from "@/lib/metadata";
import { words } from "@/lib/words";
import { BikeIcon, BookIcon, HomeIcon, TravelIcon } from "../_components/icons";
import { More, Page, PageTitle, Text } from "../_components/site";
import portrait from "@/public/images/portrait.jpg";
import triathlon from "@/public/images/triathlon.jpg";
import travel from "@/public/images/travel.jpg";
import bookclub from "@/public/images/bookclub.jpg";

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/about">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLanguage(lang)) notFound();
  return pageMetadata(lang, "/about", [words[lang].about], content(lang).about.lead);
}

const axis = { from: 2016, to: 2027 };

const technologies = [
  "Python",
  "TypeScript",
  "JavaScript",
  "SQL",
  "AWS",
  "Azure",
  "Azure OpenAI",
  "Docker",
  "Kubernetes",
  "GitHub",
  "GitLab",
];

function jsonLd(lang: Language) {
  const data = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    url: `${origin}/${lang}/about`,
    mainEntity: {
      "@type": "Person",
      name: words[lang].name,
      alternateName: languages.filter((l) => l !== lang).map((l) => words[l].name),
      description: content(lang).home.kicker,
      image: `${origin}/images/portrait.jpg`,
      sameAs: [site.linkedin],
    },
  };
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

export default async function About({ params }: PageProps<"/[lang]/about">) {
  const { lang } = await params;
  if (!isLanguage(lang)) notFound();
  const w = words[lang];
  const { home, about: t } = content(lang);
  const periods = careerSteps.map((step) => {
    const { from, to } = career[step];
    return { key: step, ...t.career[step], years: `${from}–${to ?? ""}`, span: (to ?? axis.to) - from, current: !to };
  });

  return (
    <Page lang={lang} path="/about">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(lang) }} />
      <main className="wrap page">
        <PageTitle>{w.about}</PageTitle>

        <section className="about-intro">
          <figure className="about-photo">
            <Image src={portrait} alt={home.portraitAlt} sizes="(max-width: 1055px) 100vw, 480px" loading="eager" fetchPriority="high" />
          </figure>
          <div className="about-text">
            <p className="lead">{t.lead}</p>
            <div className="mores">
              <More href={site.note} lang={lang}>
                {t.note}
              </More>
              <More href={site.linkedin} lang={lang}>
                LinkedIn
              </More>
            </div>
          </div>
        </section>

        <section className="about-section" aria-labelledby="timeline">
          <h2 id="timeline" className="section-h2">
            {w.timeline}
          </h2>
          <div className="tl">
            <div className="tl-axis" aria-hidden="true">
              {Array.from({ length: axis.to - axis.from }, (_, i) => axis.from + i).map((y) => (
                <span key={y}>{y}</span>
              ))}
            </div>
            <ol className="tl-periods">
              {periods.map((p) => (
                <li
                  key={p.key}
                  className={p.current ? "tl-now" : undefined}
                  style={{ gridColumn: `span ${p.span}` }}
                >
                  <h3 className="tl-arrow">{p.name}</h3>
                  <p className="tl-years">{p.years}</p>
                  <ul>
                    {p.points.map((point) => (
                      <li key={point}>
                        <Text>{point}</Text>
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="about-section" aria-labelledby="technologies">
          <h2 id="technologies" className="section-h2">
            {w.skills}
          </h2>
          <ul className="techs">
            {technologies.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </section>

        <section className="about-section" aria-labelledby="education">
          <h2 id="education" className="section-h2">
            {w.education}
          </h2>
          <dl className="years-list">
            {educationYears.map((year) => (
              <div key={year}>
                <dt>{year}</dt>
                <dd>{t.education[year]}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="about-section" aria-labelledby="person">
          <h2 id="person" className="section-h2">
            {w.person}
          </h2>
          <p className="about-person-lead about-home">
            <HomeIcon size={22} />
            {t.hometown}
          </p>
          <div className="about-person">
            <figure className="photo">
              <Image
                src={bookclub}
                alt={t.bookclub.alt}
                sizes="(max-width: 1055px) 100vw, 560px"
              />
            </figure>
            <div>
              <p className="about-person-lead">
                <BookIcon size={22} />
                {t.bookclub.lead}
              </p>
              <p>{t.bookclub.body}</p>
              <More href={site.hontotabibito} lang={lang}>
                {t.bookclub.link}
              </More>
            </div>
          </div>
          <div className="about-person about-person-flip">
            <figure className="photo">
              <Image
                src={triathlon}
                alt={t.triathlon.alt}
                sizes="(max-width: 1055px) 100vw, 560px"
              />
            </figure>
            <div>
              <p className="about-person-lead">
                <BikeIcon size={22} />
                {t.triathlon.lead}
              </p>
            </div>
          </div>
          <div className="about-person">
            <figure className="photo">
              <Image
                src={travel}
                alt={t.travel.alt}
                sizes="(max-width: 1055px) 100vw, 560px"
              />
            </figure>
            <div>
              <p className="about-person-lead">
                <TravelIcon size={22} />
                {t.travel.lead}
              </p>
              <p>{t.travel.body}</p>
            </div>
          </div>
        </section>
      </main>
    </Page>
  );
}
