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
import ui from "../_components/site.module.css";
import styles from "./page.module.css";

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
      <main className={`${ui.wrap} ${styles.page} ${ui.page}`}>
        <PageTitle>{w.about}</PageTitle>

        <section className={styles.aboutIntro}>
          <figure className={styles.aboutPhoto}>
            <Image src={portrait} alt={home.portraitAlt} sizes="(max-width: 1055px) 100vw, 480px" loading="eager" fetchPriority="high" />
          </figure>
          <div className={styles.aboutText}>
            <p className={`${styles.lead} ${ui.lead}`}>{t.lead}</p>
            <div className={`${styles.mores} ${ui.mores}`}>
              <More href={site.note} lang={lang}>
                {t.note}
              </More>
              <More href={site.linkedin} lang={lang}>
                LinkedIn
              </More>
            </div>
          </div>
        </section>

        <section className={styles.aboutSection} aria-labelledby="timeline">
          <h2 id="timeline" className={ui.sectionH2}>
            {w.timeline}
          </h2>
          <div className={styles.tl}>
            <div className={styles.tlAxis} aria-hidden="true">
              {Array.from({ length: axis.to - axis.from }, (_, i) => axis.from + i).map((y) => (
                <span key={y}>{y}</span>
              ))}
            </div>
            <ol className={styles.tlPeriods}>
              {periods.map((p) => (
                <li
                  key={p.key}
                  className={p.current ? styles.tlNow : undefined}
                  style={{ gridColumn: `span ${p.span}` }}
                >
                  <h3 className={styles.tlArrow}>{p.name}</h3>
                  <p className={styles.tlYears}>{p.years}</p>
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

        <section className={styles.aboutSection} aria-labelledby="technologies">
          <h2 id="technologies" className={ui.sectionH2}>
            {w.skills}
          </h2>
          <ul className={styles.techs}>
            {technologies.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </section>

        <section className={styles.aboutSection} aria-labelledby="education">
          <h2 id="education" className={ui.sectionH2}>
            {w.education}
          </h2>
          <dl className={styles.yearsList}>
            {educationYears.map((year) => (
              <div key={year}>
                <dt>{year}</dt>
                <dd>{t.education[year]}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className={styles.aboutSection} aria-labelledby="person">
          <h2 id="person" className={ui.sectionH2}>
            {w.person}
          </h2>
          <p className={`${styles.aboutPersonLead} ${styles.aboutHome}`}>
            <HomeIcon size={22} />
            {t.hometown}
          </p>
          <div className={styles.aboutPerson}>
            <figure className={`${styles.photo} ${ui.photo}`}>
              <Image
                src={bookclub}
                alt={t.bookclub.alt}
                sizes="(max-width: 1055px) 100vw, 560px"
              />
            </figure>
            <div>
              <p className={styles.aboutPersonLead}>
                <BookIcon size={22} />
                {t.bookclub.lead}
              </p>
              <p>{t.bookclub.body}</p>
              <More href={site.hontotabibito} lang={lang}>
                {t.bookclub.link}
              </More>
            </div>
          </div>
          <div className={`${styles.aboutPerson} ${styles.aboutPersonFlip}`}>
            <figure className={`${styles.photo} ${ui.photo}`}>
              <Image
                src={triathlon}
                alt={t.triathlon.alt}
                sizes="(max-width: 1055px) 100vw, 560px"
              />
            </figure>
            <div>
              <p className={styles.aboutPersonLead}>
                <BikeIcon size={22} />
                {t.triathlon.lead}
              </p>
            </div>
          </div>
          <div className={styles.aboutPerson}>
            <figure className={`${styles.photo} ${ui.photo}`}>
              <Image
                src={travel}
                alt={t.travel.alt}
                sizes="(max-width: 1055px) 100vw, 560px"
              />
            </figure>
            <div>
              <p className={styles.aboutPersonLead}>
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
